import { Outlet } from 'react-router-dom';
import TitleBar from './TitleBar';
import Sidebar from './Sidebar';

export default function Layout() {
  return (
    <div className="app-shell">
      <TitleBar />
      <main className="app-main">
        <div className="app-content">
          <Outlet />
        </div>
      </main>
      <Sidebar />
    </div>
  );
}
