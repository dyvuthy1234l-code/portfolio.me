export default function ProjectThumbnail({ project, className = '' }) {
  const { title, thumbnail } = project;

  return (
    <div className={`project-thumb-wrap ${className}`.trim()}>
      <img
        src={thumbnail}
        alt={`${title} visual showcase`}
        decoding="async"
        className="w-100 h-100 object-fit-cover"
      />
    </div>
  );
}
