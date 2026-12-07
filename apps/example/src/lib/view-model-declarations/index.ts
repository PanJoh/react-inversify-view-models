import { createHookServiceIdentifier} from '@panjoh/react-inversify-view-models';

export type ComputeService = {
    a: number;
    b: number;
    result: number | null;
    setA(value: number): void;
    setB(value: number): void;
    add(): void;
    multiply(): void; 
}

export type AppViewModel = {
    a: string;
    b: string;
    message: string | null;
    onAEdited(): void;
    onBEdited(): void;
    setA(value: string): void;
    setB(value: string): void;
    add(): void;
    multiply(): void;
}

export const ComputeServiceToken = createHookServiceIdentifier<[], ComputeService>('compute-service-token');
export const AppViewModelToken = createHookServiceIdentifier<[], AppViewModel>('app-vm-token');