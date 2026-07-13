import { Box, Button, Text, VStack, HStack, Divider, Badge } from '@chakra-ui/react'
import { CHAINS } from './Ready'

interface IConfirmProps {
  bytecode: string
  abi: string
  constructorArgs: string
  selectedChains: number[]
  confirm: () => void
  goBack: () => void
}

export default function Confirm(props: IConfirmProps) {
  const { bytecode, abi, constructorArgs, selectedChains } = props

  const selectedChainNames = selectedChains
    .map(id => CHAINS.find(c => c.id === id))
    .filter(Boolean)

  return (
    <Box>
      <VStack align="stretch" spacing={4}>
        <Box>
          <Text fontWeight="bold" mb={1}>Bytecode 长度</Text>
          <Text>{bytecode.length} 字符</Text>
        </Box>

        <Box>
          <Text fontWeight="bold" mb={1}>ABI</Text>
          <Text fontSize="sm" color="gray.600" noOfLines={5}>{abi}</Text>
        </Box>

        {constructorArgs && (
          <Box>
            <Text fontWeight="bold" mb={1}>构造函数参数</Text>
            <Text>{constructorArgs}</Text>
          </Box>
        )}

        <Divider />

        <Box>
          <Text fontWeight="bold" mb={2}>目标链 ({selectedChains.length})：</Text>
          <HStack spacing={2} flexWrap="wrap">
            {selectedChainNames.map(chain => (
              chain && <Badge key={chain.id} colorScheme="blue" p={2}>{chain.name}</Badge>
            ))}
          </HStack>
        </Box>
      </VStack>

      <HStack mt={6} spacing={4}>
        <Button onClick={props.goBack}>返回</Button>
        <Button onClick={props.confirm} colorScheme="blue">确认部署</Button>
      </HStack>
    </Box>
  )
}
