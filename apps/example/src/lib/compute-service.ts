import { useCallback, useState } from "react";
import { ComputeServiceToken, type ComputeService } from "./view-model-declarations";
import type { Container } from "inversify";

function use(): ComputeService {
    const [a, setA] = useState(0);
    const [b, setB] = useState(0);
    const [result, setResult] = useState<number | null>(null);
    
    const add = useCallback(() => {
        setResult(a + b);
    }, [a, b]);

    const multiply = useCallback(() => {
        setResult(a * b);
    }, [a, b]);

    return {
        a,
        b,
        result,
        setA,
        setB,
        add,
        multiply,
    }
}

export function addComputeServiceToContainer(container: Container) {
    container.bind(ComputeServiceToken).toConstantValue(use);
}