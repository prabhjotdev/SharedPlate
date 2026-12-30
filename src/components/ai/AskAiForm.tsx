import { WarningNote } from '../recipes/DietaryWarning'
import SegmentedControl from '../ui/SegmentedControl'

export interface AskForm {
  want: string
  count: '3' | '5' | '10'
  who: 'me' | 'everyone'
}

interface AskAiFormProps {
  form: AskForm
  onChange: (form: AskForm) => void
  avoiding: string[]
  /** Left out when there is no one else in the household. */
  canChooseWho: boolean
  error: string | null
}

const LABEL = 'block mb-2 font-semibold text-gray-900 dark:text-white'

export default function AskAiForm({ form, onChange, avoiding, canChooseWho, error }: AskAiFormProps) {
  return (
    <>
      <label htmlFor="ai-want" className={LABEL}>
        What would you like?
      </label>
      <textarea
        id="ai-want"
        rows={3}
        maxLength={300}
        value={form.want}
        onChange={(e) => onChange({ ...form, want: e.target.value })}
        placeholder="Such as quick dinners with chicken or beans"
        className="w-full mb-4 px-4 py-3 text-base bg-white dark:bg-gray-800 text-gray-900 dark:text-white border border-gray-400 dark:border-gray-500 rounded-xl resize-none focus:ring-2 focus:ring-primary-500 outline-none"
      />
      <p className={LABEL}>How many?</p>
      <SegmentedControl
        label="How many?"
        options={[{ value: '3', label: '3' }, { value: '5', label: '5' }, { value: '10', label: '10' }]}
        value={form.count}
        onChange={(count) => onChange({ ...form, count })}
      />
      {canChooseWho && (
        <>
          <p className={`${LABEL} mt-4`}>Who is eating?</p>
          <SegmentedControl
            label="Who is eating?"
            options={[{ value: 'me', label: 'Just me' }, { value: 'everyone', label: 'Everyone' }]}
            value={form.who}
            onChange={(who) => onChange({ ...form, who })}
          />
        </>
      )}
      <p className="mb-4 text-sm break-words text-gray-600 dark:text-gray-400">
        {avoiding.length > 0 ? `Avoiding ${avoiding.join(', ')}` : 'No restrictions to avoid'}
      </p>
      {error && (
        <div role="alert" className="mb-4">
          <WarningNote>{error}</WarningNote>
        </div>
      )}
      <p className="text-sm text-gray-600 dark:text-gray-400">
        This and what you avoid go to ChatGPT. No names are sent unless you type them.
      </p>
    </>
  )
}
