import { type Container, type ServiceIdentifier } from 'inversify';
import { createContext, useContext } from 'react';

export const DiContainerContext = createContext<Container | null>(null);
export const DiContainerProvider = DiContainerContext.Provider;

export function useViewModel<A extends unknown[], VM>(token: ServiceIdentifier<(...args: A) => VM>, ...args: A) {
    const container = useContext(DiContainerContext);
    if (container == null) {
        throw new Error('useViewModel called and no container was provides');
    }

    const use = container.get(token);

    return use(...args);
}