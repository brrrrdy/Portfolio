// External link that falls back to plain content when there's no URL
// (e.g. client projects with no public site or repo)
function OptionalLink({ href, className, children, ...rest }) {
  if (!href) {
    return <span className={className}>{children}</span>;
  }

  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={className}
      {...rest}
    >
      {children}
    </a>
  );
}

export default OptionalLink;
