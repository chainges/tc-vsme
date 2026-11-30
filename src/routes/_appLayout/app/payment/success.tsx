import { createFileRoute, Link } from '@tanstack/react-router'
import { ArrowRight, BarChart3, Check, FileText, Users } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'

export const Route = createFileRoute('/_appLayout/app/payment/success')({
  component: RouteComponent,
})

function RouteComponent() {
  const unlocked = [
    { icon: BarChart3, label: 'Full climate reporting' },
    { icon: Users, label: 'Up to 3 team members' },
    { icon: FileText, label: 'Advanced analytics and exports' },
  ]

  const nextSteps = [
    'Invite your team',
    'Complete your company profile',
    'Start your first disclosure',
  ]

  return (
    <main className="min-h-full bg-muted/30 px-4 py-10 md:px-8 md:py-14">
      <div className="mx-auto flex w-full max-w-3xl flex-col items-center">
        <div className="mb-5 flex size-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-700 ring-8 ring-emerald-50">
          <Check aria-hidden="true" className="size-7" strokeWidth={3} />
        </div>

        <div className="mb-7 max-w-xl text-center">
          <h1 className="text-2xl font-semibold tracking-tight md:text-3xl">
            Thank you for subscribing!
          </h1>
          <p className="mt-2 text-sm text-muted-foreground md:text-base">
            Your Professional plan is active. You can now continue setting up
            your workspace.
          </p>
        </div>

        <div className="mb-8 flex w-full flex-col-reverse items-center gap-2 sm:flex-row sm:justify-center sm:gap-4">
          <Button asChild className="w-full sm:w-auto">
            <Link to="/create-organization" reloadDocument>
              Setup organization
              <ArrowRight aria-hidden="true" className="ml-2 size-4" />
            </Link>
          </Button>
          <Button type="button" variant="link" disabled>
            View billing details
          </Button>
        </div>

        <Card className="w-full gap-0 py-0">
          <CardHeader className="px-5 pt-5 pb-3 md:px-6">
            <CardTitle className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
              Order summary
            </CardTitle>
          </CardHeader>
          <CardContent className="px-5 pb-5 md:px-6">
            <div className="flex items-center justify-between gap-4 py-3 text-sm">
              <span className="text-muted-foreground">Plan</span>
              <span className="font-medium">Professional · Monthly</span>
            </div>
            <Separator />
            <div className="flex items-center justify-between gap-4 py-3 text-sm">
              <span className="text-muted-foreground">Billing cycle</span>
              <span className="font-medium">Monthly</span>
            </div>
            <Separator />
            <div className="flex items-center justify-between gap-4 py-3 text-sm">
              <span className="text-muted-foreground">Subscription</span>
              <Badge className="bg-emerald-100 text-emerald-800 hover:bg-emerald-100">
                Active
              </Badge>
            </div>
          </CardContent>
        </Card>

        <section className="mt-8 w-full" aria-labelledby="unlocked-heading">
          <h2
            id="unlocked-heading"
            className="mb-3 text-xs font-medium uppercase tracking-wide text-muted-foreground"
          >
            What&apos;s unlocked
          </h2>
          <div className="grid gap-3 sm:grid-cols-3">
            {unlocked.map(({ icon: Icon, label }) => (
              <Card key={label} className="gap-3 px-4 py-4 shadow-none">
                <div className="flex size-8 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <Icon aria-hidden="true" className="size-4" />
                </div>
                <p className="text-sm font-medium">{label}</p>
              </Card>
            ))}
          </div>
        </section>

        <section className="mt-8 w-full" aria-labelledby="next-steps-heading">
          <h2
            id="next-steps-heading"
            className="mb-3 text-xs font-medium uppercase tracking-wide text-muted-foreground"
          >
            Next steps
          </h2>
          <Card className="gap-0 px-4 py-1 shadow-none">
            {nextSteps.map((step, index) => (
              <div key={step}>
                {index > 0 && <Separator />}
                <div className="flex items-center gap-3 py-3">
                  <span
                    className={`flex size-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${
                      index === 0
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-primary/10 text-primary'
                    }`}
                  >
                    {index + 1}
                  </span>
                  <span className="text-sm">{step}</span>
                </div>
              </div>
            ))}
          </Card>
        </section>
      </div>
    </main>
  )
}
    