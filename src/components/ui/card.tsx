import type { HTMLAttributes } from 'react'
import { cn } from '@/utils/cn'

export const Card = ({ className, ...p }: HTMLAttributes<HTMLDivElement>) => (
  <div className={cn('card', className)} {...p} />
)
