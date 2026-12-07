import { vi, describe, afterEach, beforeEach, it, expect } from 'vitest';
import type { AppViewModel, ComputeService } from './view-model-declarations';
import AppViewModelFactory from './app-view-model';
import { renderHook } from '@testing-library/react'; 

const computeServiceMock: ComputeService = {
    a: 0,
    b: 0,
    result: null,
    setA: vi.fn(),
    setB: vi.fn(),
    add: vi.fn(),
    multiply: vi.fn(),
}

describe('AppViewModel unit tests', () => {
    let useViewModel: () => AppViewModel;

    afterEach(() => {
        vi.clearAllMocks();
        computeServiceMock.a = 0;
        computeServiceMock.b = 0;
        computeServiceMock.result = null;
    });

    beforeEach(() => {
        useViewModel = AppViewModelFactory(() => computeServiceMock);
    });

    it('should mount with the right values', () => {
        const { a, b, message } = renderHook(useViewModel).result.current;

        expect(a).toBe('0');
        expect(b).toBe('0');
        expect(message).toBeNull();
    });

    it('call setter correctly', () => {
        const { setA, setB } = renderHook(useViewModel).result.current;

        setA('20');
        setB('');

        expect(computeServiceMock.setA).toHaveBeenCalledWith(20);
        expect(computeServiceMock.setB).toHaveBeenCalledWith(0);
    });

    it('should show the right message', () => {
        computeServiceMock.result = 20;
        const { message } = renderHook(useViewModel).result.current;

        expect(message).toEqual('The Result is 20');
    });

    it('should call multiply, and show the result', () => {
        const { result, rerender } = renderHook(useViewModel);
        const { multiply } = result.current;

        multiply();

        expect(computeServiceMock.multiply).toHaveBeenCalledOnce();

        computeServiceMock.result = 30;
        rerender();

        const { message } = result.current;
        expect(message).toBe('The Result is 30');
    });

    it('should correct the inputs', () => {
        const { result, rerender } = renderHook(useViewModel);

        const { setA } = result.current;

        setA('');
        rerender();
        
        const { onAEdited } = result.current;
        
        onAEdited();
        rerender();

        const  { a } = result.current;
        expect(a).toBe('0')

        
        
        const { setB } = result.current;

        setB('');
        rerender();

        const { onBEdited } = result.current;

        onBEdited();
        rerender();

        const { b } = result.current;
        expect(b).toBe('0');
    })
});