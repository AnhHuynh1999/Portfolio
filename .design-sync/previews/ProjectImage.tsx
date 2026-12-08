import { ProjectImage, PROJECTS } from 'bao-anh-it'

const project = PROJECTS.find((p) => p.slug === 'chia-tien')!

// Lazy project thumbnail that swaps to the brand card if the image fails to load.
export const Thumbnail = () => (
  <div className='project-img-wrapper' style={{ maxWidth: 380 }}>
    <ProjectImage src={project.imgPath} alt={project.title} />
  </div>
)
