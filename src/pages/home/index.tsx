import { Box, Button, VStack } from '@chakra-ui/react'
import { NavLink } from 'react-router-dom'
export default function () {
  return (
    <Box pt='100px'>
      <VStack spacing={4} align='flex-start'>
        <NavLink to='/multi-transfer'>
          <Button>批量转账</Button>
        </NavLink>
        <NavLink to='/deploy-contract'>
          <Button>一键发布合约到多链</Button>
        </NavLink>
      </VStack>
    </Box>
  )
}
