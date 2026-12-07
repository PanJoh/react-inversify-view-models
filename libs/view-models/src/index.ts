import { Container, type ServiceIdentifier } from "inversify";
import { createContext, useContext } from 'react';

export const DiContainerContext = createContext<Container | null>(null);
export const DiContainerProvider = DiContainerContext.Provider;

export type HookServiceIdentifier<A extends unknown[], VM> = ServiceIdentifier<(...args: A) => VM>;

export function createHookServiceIdentifier<A extends unknown[], VM>(description: string) {
    return Symbol(description) as HookServiceIdentifier<A, VM>;
}

export function useViewModel<A extends unknown[], VM>(token: HookServiceIdentifier<A, VM>, ...args: A) {
    const container = useContext(DiContainerContext);
    if (container == null) {
        throw new Error('useViewModel was called ouside of a container context');
    }

    const use = container.get(token);

    return use(...args);
}