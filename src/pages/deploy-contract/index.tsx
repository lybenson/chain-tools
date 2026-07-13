import { Box, useToast } from "@chakra-ui/react"
import { useState, useRef } from "react"
import { ethers } from "ethers"
import { Stepper } from 'react-form-stepper'
import Ready, { IDeployReadyData } from "./Ready"
import Confirm from "./Confirm"
import Feedback from "./Feedback"
import useDeployContractStore, { IDeployResult } from '../../store/deploy-contract'

const STEPS = [
  { label: '准备' },
  { label: '确认' },
  { label: '部署结果' }
]

export default function DeployContract() {
  const toast = useToast()

  const [activeIndex, setActiveIndex] = useState(0)
  const [formData, setFormData] = useState<IDeployReadyData>({
    bytecode: '',
    abi: '',
    constructorArgs: '',
    selectedChains: [],
  })

  const {
    results,
    deploying,
    currentDeployChain,
    addResult,
    setDeploying,
    setCurrentDeployChain,
    setResults,
    reset,
  } = useDeployContractStore()

  const deployRef = useRef(false)

  const goNext = (index: number, data: IDeployReadyData) => {
    setActiveIndex(index)
    setFormData(data)
  }

  const goBack = () => {
    setActiveIndex(0)
  }

  const parseConstructorArgs = (argsStr: string): any[] => {
    if (!argsStr.trim()) return []
    // Split by comma and trim
    return argsStr.split(',').map(arg => arg.trim()).filter(arg => arg.length > 0)
  }

  // Deploy to a single chain
  const deployToChain = async (chainId: number): Promise<IDeployResult> => {
    const chainInfo = [
      { id: 1, name: 'Ethereum Mainnet', chainIdHex: '0x1' },
      { id: 5, name: 'Goerli Testnet', chainIdHex: '0x5' },
      { id: 137, name: 'Polygon Mainnet', chainIdHex: '0x89' },
      { id: 80001, name: 'Polygon Mumbai Testnet', chainIdHex: '0x13881' },
    ].find(c => c.id === chainId)

    const chainName = chainInfo?.name || `Chain ${chainId}`
    const chainIdHex = chainInfo?.chainIdHex || `0x${chainId.toString(16)}`

    try {
      // Request network switch
      if (window.ethereum) {
        try {
          await window.ethereum.request({
            method: 'wallet_switchEthereumChain',
            params: [{ chainId: chainIdHex }],
          })
        } catch (switchError: any) {
          // If the chain hasn't been added to the wallet, try to add it
          if (switchError.code === 4902 && chainInfo) {
            // We'll just throw in this case since we don't have RPC URLs handy
            throw new Error(`请在钱包中手动切换到 ${chainName}，然后再试`)
          }
          throw switchError
        }
      }

      // Wait briefly for the signer to update
      await new Promise(resolve => setTimeout(resolve, 1500))

      // We need to re-fetch signer — wagmi should update it
      // For simplicity, use the current signer which should reflect the new chain
      // Actually, after switching network, the page will re-render and signer will update.
      // But we're in a loop, so we need to handle this carefully.
      
      // We need to get a fresh signer. The easiest way in this codebase is to 
      // use window.ethereum to get a provider and create a signer.
      if (!window.ethereum) {
        throw new Error('未检测到钱包 (MetaMask)')
      }

      const provider = new ethers.providers.Web3Provider(window.ethereum)
      const deploySigner = provider.getSigner()

      // Parse ABI
      let abi: any
      try {
        abi = JSON.parse(formData.abi)
      } catch {
        throw new Error('ABI JSON 解析失败')
      }

      // Create contract factory
      const factory = new ethers.ContractFactory(abi, formData.bytecode, deploySigner)

      // Parse constructor args
      const constructorArgs = parseConstructorArgs(formData.constructorArgs)

      // Deploy contract
      const contract = await factory.deploy(...constructorArgs, {
        gasLimit: 5e6,
      })

      await contract.deployTransaction.wait()

      return {
        chainId,
        chainName,
        contractAddress: contract.address,
        txHash: contract.deployTransaction.hash,
        success: true,
      }
    } catch (error: any) {
      console.error(`Deploy to ${chainName} failed:`, error)
      return {
        chainId,
        chainName,
        contractAddress: '',
        txHash: '',
        success: false,
        error: error.reason || error.message || '未知错误',
      }
    }
  }

  const deployToAllChains = async () => {
    if (deployRef.current) return
    deployRef.current = true

    setDeploying(true)
    setResults([])
    setActiveIndex(2)

    for (const chainId of formData.selectedChains) {
      setCurrentDeployChain(chainId)
      const result = await deployToChain(chainId)
      addResult(result)
    }

    setCurrentDeployChain(null)
    setDeploying(false)
    deployRef.current = false

    toast({
      title: '部署完成',
      status: 'success',
      duration: 3000,
    })
  }

  const handleReset = () => {
    reset()
    setFormData({
      bytecode: '',
      abi: '',
      constructorArgs: '',
      selectedChains: [],
    })
    setActiveIndex(0)
  }

  return (
    <Box pt="200px">
      <Stepper
        steps={STEPS}
        activeStep={activeIndex}
      />
      {activeIndex === 0 && <Ready goNext={goNext} />}
      {activeIndex === 1 && (
        <Confirm
          bytecode={formData.bytecode}
          abi={formData.abi}
          constructorArgs={formData.constructorArgs}
          selectedChains={formData.selectedChains}
          confirm={deployToAllChains}
          goBack={goBack}
        />
      )}
      {activeIndex === 2 && (
        <Feedback
          results={results}
          deploying={deploying}
          currentDeployChain={currentDeployChain}
          onReset={handleReset}
        />
      )}
    </Box>
  )
}
