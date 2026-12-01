import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { SettingsProvider } from './features/settings';
import { MainLayout } from './components/layout/MainLayout';
import { Dashboard } from './pages/Dashboard';
import { Calculator } from './pages/Calculator';
import { CurrencyConverter } from './pages/CurrencyConverter';
import { ExchangeRates } from './pages/ExchangeRates';
import { TradeCalculator } from './pages/TradeCalculator';
import { ExportCosting } from './pages/ExportCosting';
import { UnitConverter } from './pages/UnitConverter';
import { FinanceCalculator } from './pages/FinanceCalculator';
import { History } from './pages/History';
import { Settings } from './pages/Settings';
import './App.css';

function App() {
  return (
    <SettingsProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<MainLayout />}>
            <Route index element={<Dashboard />} />
            <Route path="calculator" element={<Calculator />} />
            <Route path="currency" element={<CurrencyConverter />} />
            <Route path="exchange-rates" element={<ExchangeRates />} />
            <Route path="trade" element={<TradeCalculator />} />
            <Route path="trade-calculator" element={<TradeCalculator />} />
            <Route path="costing" element={<ExportCosting />} />
            <Route path="export-costing" element={<ExportCosting />} />
            <Route path="converter" element={<UnitConverter />} />
            <Route path="unit-converter" element={<UnitConverter />} />
            <Route path="finance" element={<FinanceCalculator />} />
            <Route path="history" element={<History />} />
            <Route path="settings" element={<Settings />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </SettingsProvider>
  );
}

export default App;
