import { expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import ServingsControl from './ServingsControl'

it('says when amounts differ from the recipe and can go back', async () => {
  const onChange = vi.fn()
  render(<ServingsControl servings={2} original={4} isOriginalKnown onChange={onChange} />)
  screen.getByText('Recipe serves 4. Amounts are adjusted.')
  await userEvent.click(screen.getByRole('button', { name: 'Show original amounts' }))
  expect(onChange).toHaveBeenCalledWith(4)
})

it('says nothing about adjusting when the amounts are as written', () => {
  render(<ServingsControl servings={4} original={4} isOriginalKnown onChange={() => {}} />)
  expect(screen.queryByText(/adjusted/)).toBeNull()
})

it('does not claim a serving size the recipe never gave', () => {
  render(<ServingsControl servings={3} original={2} isOriginalKnown={false} onChange={() => {}} />)
  screen.getByText('Amounts are adjusted.')
})
