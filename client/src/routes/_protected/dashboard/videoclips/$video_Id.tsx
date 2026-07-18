import { createFileRoute } from '@tanstack/react-router'
import VideoClips from '../../../../Pages/VideoClips'

export const Route = createFileRoute('/_protected/dashboard/videoclips/$video_Id')({
  component: VideoClips,
})
