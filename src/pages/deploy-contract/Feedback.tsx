import { Box, Text, VStack, HStack, Badge, Spinner, Button, Link } from '@chakra-ui/react'
import { IDeployResult } from '../../store/deploy-contract'
import { CHAINS } from './Ready'

interface IFeedbackProps {
  results: IDeployResult[]
  deploying: boolean
  currentDeployChain: number | null
  onReset: () => void
}

function getExplorerUrl(chainId: number, address: string): string {
  switch (chainId) {
    case 1:
      return `https://etherscan.io/address/${address}`
    case 5:
      return `https://goerli.etherscan.io/address/${address}`
    case 137:
      return `https://polygonscan.com/address/${address}`
    case 80001:
      return `https://mumbai.polygonscan.com/address/${address}`
    default:
      return '#'
  }
}

export default function Feedback(props: IFeedbackProps) {
  const { results, deploying, currentDeployChain, onReset } = props

  const currentChainName = currentDeployChain
    ? CHAINS.find(c => c.id === currentDeployChain)?.name
    : ''

  return (
    <Box>
      {deploying && (
        <HStack mb={4} p={3} bg="blue.50" borderRadius="md">
          <Spinner size="sm" color="blue.500" />
          <Text>
            正在部署到 <Badge colorScheme="blue">{currentChainName}</Badge>...
          </Text>
        </HStack>
      )}

      {results.length > 0 && (
        <VStack align="stretch" spacing={3}>
          <Text fontWeight="bold">部署结果：</Text>
          {results.map((result, index) => (
            <Box
              key={index}
              p={3}
              borderWidth="1px"
              borderRadius="md"
              borderColor={result.success ? 'green.300' : 'red.300'}
              bg={result.success ? 'green.50' : 'red.50'}
            >
              <HStack mb={1}>
                <Badge colorScheme={result.success ? 'green' : 'red'}>
                  {result.success ? '成功' : '失败'}
                </Badge>
                <Text fontWeight="bold">{result.chainName}</Text>
              </HStack>
              {result.success ? (
                <VStack align="stretch" spacing={1} mt={2}>
                  <Text fontSize="sm">
                    合约地址:{' '}
                    <Link
                      href={getExplorerUrl(result.chainId, result.contractAddress)}
                      isExternal
                      color="blue.500"
                    >
                      {result.contractAddress}
                    </Link>
                  </Text>
                  <Text fontSize="sm" color="gray.600">
                    Tx Hash: {result.txHash.slice(0, 20)}...
                  </Text>
                </VStack>
              ) : (
                <Text fontSize="sm" color="red.500" mt={1}>
                  错误: {result.error}
                </Text>
              )}
            </Box>
          ))}
        </VStack>
      )}

      {!deploying && results.length > 0 && (
        <Button mt={6} onClick={onReset} colorScheme="blue">
          重新部署
        </Button>
      )}
    </Box>
  )
}
