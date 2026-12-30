import { expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import ActionMenu from './ActionMenu'

const setup = () => {
  const onEdit = vi.fn()
  render(
    <>
      <ActionMenu label="More options" actions={[{ label: 'Edit', icon: 'M0 0', onSelect: onEdit }]} />
      <p>outside</p>
    </>
  )
  return { onEdit, open: () => userEvent.click(screen.getByRole('button', { name: 'More options' })) }
}

it('runs the chosen action and closes', async () => {
  const { onEdit, open } = setup()
  expect(screen.queryByText('Edit')).toBeNull()
  await open()
  await userEvent.click(screen.getByRole('button', { name: 'Edit' }))
  expect(onEdit).toHaveBeenCalledOnce()
  expect(screen.queryByText('Edit')).toBeNull()
})

it('closes on Escape or a tap outside without doing anything', async () => {
  const { onEdit, open } = setup()
  await open()
  await userEvent.keyboard('{Escape}')
  expect(screen.queryByText('Edit')).toBeNull()
  await open()
  await userEvent.click(screen.getByText('outside'))
  expect(screen.queryByText('Edit')).toBeNull()
  expect(onEdit).not.toHaveBeenCalled()
})
