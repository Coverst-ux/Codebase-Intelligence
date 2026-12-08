import "./App.css";

function App() {
  return (
    <div className="app">
      <aside className="sidebar">
        <div className="app-brand">
          <svg
            className="brand-icon"
            viewBox="0 0 32 32"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-hidden="true"
          >
            <circle cx="16" cy="16" r="7" />
            <path d="M16 2.5V9 M16 23V29.5 M2.5 16H9 M23 16H29.5" />
            <circle cx="16" cy="16" r="1.5" fill="currentColor" />
          </svg>

          <h2>Codebase Intelligence</h2>
        </div>

        <nav className="sidebar-nav">
          <p className="nav-label">WORKSPACE</p>

          <a className="nav-item active">Overview</a>
          <a className="nav-item">Structure</a>
          <a className="nav-item">Dependencies</a>
          <a className="nav-item">Insights</a>
        </nav>

        <div className="sidebar-bottom">
          <button className="settings-button">
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
              <path d="M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z" />
              <path d="M19 13.5a7.2 7.2 0 0 0 0-3l2-1.5-2-3.5-2.4 1a7.5 7.5 0 0 0-2.6-1.5L13.5 2h-3l-.5 3a7.5 7.5 0 0 0-2.6 1.5l-2.4-1-2 3.5 2 1.5a7.2 7.2 0 0 0 0 3l-2 1.5 2 3.5 2.4-1a7.5 7.5 0 0 0 2.6 1.5l.5 3h3l.5-3a7.5 7.5 0 0 0 2.6-1.5l2.4 1 2-3.5-2-1.5Z" />
            </svg>
            <span>Settings</span>
          </button>
        </div>
      </aside>

      <main className="main-content">
        <header className="page-header">
          <p>Overview</p>
        </header>

        <div className="page-content">
          <section className="project-overview">
            <p className="eyebrow">REPOSITORY OVERVIEW</p>
            <h1>My Repository</h1>
            <p className="project-description">Your codebase at a glance.</p>
          </section>

          <section className="repository-section">
            <h2>No repository open</h2>
            <p>Choose a local repository to start analyzing.</p>
            <button className="open-repository-button">Open repository</button>
          </section>

          <section className="exploration-section">
            <h2>Explore</h2>

            <div className="exploration-grid">
              <div className="exploration-card">
                <div className="exploration-card-heading">
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M3 7a2 2 0 0 1 2-2h5l2 2h7a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                    <path d="M3 10h18" />
                  </svg>
                  <h3>Files</h3>
                </div>
                <p>Explore your repository's structure.</p>
              </div>

              <div className="exploration-card">
                <div className="exploration-card-heading">
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M8 12h8M13 9l3-3M13 15l3 3" />
                    <circle cx="5" cy="12" r="3" />
                    <circle cx="19" cy="5" r="3" />
                    <circle cx="19" cy="19" r="3" />
                  </svg>
                  <h3>Dependencies</h3>
                </div>
                <p>Understand how components connect.</p>
              </div>

              <div className="exploration-card">
                <div className="exploration-card-heading">
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M4 19V5M4 19h16" />
                    <path d="m7 15 4-4 3 2 5-7" />
                  </svg>
                  <h3>Insights</h3>
                </div>
                <p>Discover complexity and potential issues.</p>
              </div>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}

export default App;
