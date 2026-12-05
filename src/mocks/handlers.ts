import { accountHandlers } from './handlers/account'
import { publicHandlers } from './handlers/public'

export const handlers = [...publicHandlers, ...accountHandlers]
