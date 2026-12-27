import { createFileRoute } from '@tanstack/react-router'
import { ContentPage } from '@/pages/content-page'

export const Route = createFileRoute('/content')({
  component: ContentPage,
})
