import create from 'zustand'

export interface IDeployResult {
  chainId: number
  chainName: string
  contractAddress: string
  txHash: string
  success: boolean
  error?: string
}

interface DeployContractState {
  bytecode: string
  abi: string
  constructorArgs: string
  selectedChains: number[]
  results: IDeployResult[]
  deploying: boolean
  currentDeployChain: number | null
  setBytecode: (value: string) => void
  setAbi: (value: string) => void
  setConstructorArgs: (value: string) => void
  setSelectedChains: (value: number[]) => void
  setResults: (value: IDeployResult[]) => void
  addResult: (value: IDeployResult) => void
  setDeploying: (value: boolean) => void
  setCurrentDeployChain: (value: number | null) => void
  reset: () => void
}

const useDeployContractStore = create<DeployContractState>((set) => ({
  bytecode: '',
  abi: '',
  constructorArgs: '',
  selectedChains: [],
  results: [],
  deploying: false,
  currentDeployChain: null,
  setBytecode: (value) => set({ bytecode: value }),
  setAbi: (value) => set({ abi: value }),
  setConstructorArgs: (value) => set({ constructorArgs: value }),
  setSelectedChains: (value) => set({ selectedChains: value }),
  setResults: (value) => set({ results: value }),
  addResult: (value) => set((state) => ({ results: [...state.results, value] })),
  setDeploying: (value) => set({ deploying: value }),
  setCurrentDeployChain: (value) => set({ currentDeployChain: value }),
  reset: () => set({
    bytecode: '',
    abi: '',
    constructorArgs: '',
    selectedChains: [],
    results: [],
    deploying: false,
    currentDeployChain: null,
  })
}))

export default useDeployContractStore
