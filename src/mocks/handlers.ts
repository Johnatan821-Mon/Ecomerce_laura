import { accountHandlers } from './handlers/account'
import { adminHandlers } from './handlers/admin'
import { publicHandlers } from './handlers/public'

export const handlers = [...publicHandlers, ...accountHandlers, ...adminHandlers]
