import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import { TopBar } from '../TobBar/TopBar';
import { routes } from '../../routes';

export function App() {
  return (
    <>

      <HashRouter>

        <TopBar />

        <Routes>

          {routes.map((route) => (
            <Route key={route.path} {...route} />
          ))}

          <Route path="*" element={<Navigate to="/" />} />

        </Routes>

      </HashRouter>

    </>

  );
}

export default App;
