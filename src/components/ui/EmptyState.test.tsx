import { expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { RecipesEmptyState } from './EmptyState'

it('offers a way to add the first recipe', async () => {
  const onAddClick = vi.fn()
  render(<RecipesEmptyState onAddClick={onAddClick} />)
  await userEvent.click(screen.getByRole('button', { name: 'Add First Recipe' }))
  expect(onAddClick).toHaveBeenCalledOnce()
})
