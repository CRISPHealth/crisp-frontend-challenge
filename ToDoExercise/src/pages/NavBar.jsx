import "./NavBar.css";

const LINKS = [
  { path: "/", label: "Home" },
  { path: "/todos", label: "To-do" },
  { path: "/metrics", label: "Metrics" },
];

export default function NavBar({ current }) {
  return (
    <nav className="navbar" aria-label="Main">
      <div className="navbar-inner">
        <a className="navbar-brand" href="#/">
          Tasks
        </a>
        <ul className="navbar-links">
          {LINKS.map((link) => (
            <li key={link.path}>
              <a
                className="navbar-link"
                href={`#${link.path}`}
                aria-current={current === link.path ? "page" : undefined}
              >
                {link.label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  );
}
