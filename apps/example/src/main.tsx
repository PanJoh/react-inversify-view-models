import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { DiContainerProvider } from '@panjoh/react-inversify-view-models';
import { Container } from 'inversify'
import { addAppViewModelToContainer } from './lib/app-view-model.ts'
import { addComputeServiceToContainer } from './lib/compute-service.ts'

const container = new Container()

addAppViewModelToContainer(container);
addComputeServiceToContainer(container);

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <DiContainerProvider value={container}>
      <App />
    </DiContainerProvider>
  </StrictMode>,
)
