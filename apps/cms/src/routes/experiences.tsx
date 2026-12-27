import { createFileRoute } from '@tanstack/react-router'
import { ExperiencesPage } from '@/pages/experiences-page'

export const Route = createFileRoute('/experiences')({
  component: ExperiencesPage,
})
