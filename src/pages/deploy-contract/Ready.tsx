import { Box, Button, Checkbox, CheckboxGroup, FormControl, FormLabel, Input, Textarea, useToast, Stack, VStack } from "@chakra-ui/react"
import { ChangeEvent, useState } from "react"

export interface IDeployReadyData {
  bytecode: string
  abi: string
  constructorArgs: string
  selectedChains: number[]
}

export const CHAINS = [
  { id: 1, name: 'Ethereum Mainnet', chainIdHex: '0x1' },
  { id: 5, name: 'Goerli Testnet', chainIdHex: '0x5' },
  { id: 137, name: 'Polygon Mainnet', chainIdHex: '0x89' },
  { id: 80001, name: 'Polygon Mumbai Testnet', chainIdHex: '0x13881' },
]

interface IReadyProps {
  goNext: (index: number, data: IDeployReadyData) => void
}

export default function Ready(props: IReadyProps) {
  const toast = useToast()
  const [bytecode, setBytecode] = useState('')
  const [abi, setAbi] = useState('')
  const [constructorArgs, setConstructorArgs] = useState('')
  const [selectedChains, setSelectedChains] = useState<number[]>([])

  const handleBytecodeChange = (event: ChangeEvent<HTMLTextAreaElement>) => {
    setBytecode(event.target.value)
  }

  const handleAbiChange = (event: ChangeEvent<HTMLTextAreaElement>) => {
    setAbi(event.target.value)
  }

  const handleConstructorArgsChange = (event: ChangeEvent<HTMLInputElement>) => {
    setConstructorArgs(event.target.value)
  }

  const handleChainChange = (values: (string | number)[]) => {
    setSelectedChains(values.map(v => Number(v)))
  }

  const nextStep = () => {
    if (!bytecode.trim()) {
      return toast({
        description: '请输入合约bytecode',
        status: 'error'
      })
    }
    if (!abi.trim()) {
      return toast({
        description: '请输入合约ABI',
        status: 'error'
      })
    }
    // Validate ABI is valid JSON
    try {
      JSON.parse(abi)
    } catch (e) {
      return toast({
        description: 'ABI格式错误，请输入有效的JSON',
        status: 'error'
      })
    }
    if (selectedChains.length === 0) {
      return toast({
        description: '请至少选择一个目标链',
        status: 'error'
      })
    }
    props.goNext(1, { bytecode, abi, constructorArgs, selectedChains })
  }

  return (
    <Box>
      <FormControl mb={4}>
        <FormLabel>合约 Bytecode（0x 开头）</FormLabel>
        <Textarea
          resize="vertical"
          value={bytecode}
          onChange={handleBytecodeChange}
          placeholder="0x608060405234..."
          minH="100px"
        />
      </FormControl>

      <FormControl mb={4}>
        <FormLabel>合约 ABI（JSON 格式）</FormLabel>
        <Textarea
          resize="vertical"
          value={abi}
          onChange={handleAbiChange}
          placeholder='[{"type":"constructor","inputs":...}]'
          minH="150px"
        />
      </FormControl>

      <FormControl mb={4}>
        <FormLabel>构造函数参数（可选，多个参数用逗号分隔）</FormLabel>
        <Input
          value={constructorArgs}
          onChange={handleConstructorArgsChange}
          placeholder="arg1,arg2,..."
        />
      </FormControl>

      <FormControl mb={4}>
        <FormLabel>选择目标链</FormLabel>
        <CheckboxGroup value={selectedChains} onChange={handleChainChange}>
          <VStack align="flex-start" spacing={2}>
            {CHAINS.map(chain => (
              <Checkbox key={chain.id} value={chain.id}>
                {chain.name} (Chain ID: {chain.id})
              </Checkbox>
            ))}
          </VStack>
        </CheckboxGroup>
      </FormControl>

      <Button onClick={nextStep} colorScheme="blue">下一步</Button>
    </Box>
  )
}
