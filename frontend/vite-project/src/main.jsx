import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { ModuleRegistry } from 'ag-grid-community';
import './index.css'
import App from './App.jsx'
// import { Provider } from 'react-redux'
// import Store from './store/userstore.js'
import {
  AllEnterpriseModule
} from "ag-grid-enterprise";

ModuleRegistry.registerModules([
  AllEnterpriseModule
]);


createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>
  // <Provider store={Store}>
  //   <App />
  // </Provider>
)
