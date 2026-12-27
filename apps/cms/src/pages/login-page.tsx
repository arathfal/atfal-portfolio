import { useForm } from '@tanstack/react-form'
import { useNavigate } from '@tanstack/react-router'
import { login } from '@/server/auth/auth.functions'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'

export function LoginPage() {
  const navigate = useNavigate()
  const form = useForm({
    defaultValues: { username: '', password: '' },
    validators: {
      onSubmitAsync: async ({ value }) => {
        try {
          const { success } = await login({ data: value })
          if (!success) return 'Username or password is incorrect.'
        } catch {
          return 'Unable to sign in right now. Try again.'
        }
      },
    },
    onSubmit: async () => {
      await navigate({ to: '/', replace: true })
    },
  })

  return (
    <main className="page-wrap grid h-screen place-items-center py-10">
      <div className="island-shell rise-in w-full max-w-md px-6 py-10 [--panel-glow:var(--glow-secondary)] sm:px-10 sm:py-14">
        <p className="island-kicker mb-3">Welcome Back</p>
        <h1 className="display-title mb-5 text-3xl leading-[1.02] font-bold tracking-tight text-ink sm:text-4xl">
          Sign In
        </h1>
        <form
          method="post"
          className="space-y-6"
          onSubmit={(event) => {
            event.preventDefault()
            if (!form.state.isSubmitting) void form.handleSubmit()
          }}
        >
          <div className="space-y-4">
            <form.Field name="username">
              {(field) => (
                <Input
                  label="Username"
                  name={field.name}
                  autoComplete="username"
                  placeholder="Enter username"
                  required
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  onChange={(event) => field.handleChange(event.target.value)}
                />
              )}
            </form.Field>
            <form.Field name="password">
              {(field) => (
                <Input
                  label="Password"
                  name={field.name}
                  autoComplete="current-password"
                  placeholder="Enter password"
                  type="password"
                  required
                  value={field.state.value}
                  onBlur={field.handleBlur}
                  onChange={(event) => field.handleChange(event.target.value)}
                />
              )}
            </form.Field>
          </div>
          <form.Subscribe
            selector={(state) =>
              [state.isSubmitting, state.errorMap.onSubmit] as const
            }
          >
            {([isSubmitting, error]) => (
              <>
                {error && (
                  <p role="alert" className="text-sm text-ruby">
                    {error}
                  </p>
                )}
                <Button
                  type="submit"
                  className="w-full"
                  disabled={isSubmitting}
                >
                  {isSubmitting ? 'Signing in…' : 'Sign In'}
                </Button>
              </>
            )}
          </form.Subscribe>
        </form>
      </div>
    </main>
  )
}
