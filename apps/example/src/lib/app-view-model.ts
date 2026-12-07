import { useCallback, useState } from "react";
import { AppViewModelToken, ComputeServiceToken, type AppViewModel, type ComputeService } from "./view-model-declarations";
import type { Container } from "inversify";

function use(useComputeService: () => ComputeService): AppViewModel {
    const {result, setA, setB, add, multiply} = useComputeService();

    const [aTxt, setATxt] = useState('0');
    const [bTxt, setBTxt] = useState('0');

    const onAEdited = useCallback(() => {
        if (!aTxt) {
            setATxt('0');
        }
    },[aTxt]);

    const onBEdited = useCallback(() => {
        if (!bTxt) {
            setBTxt('0')
        }
    }, [bTxt]);

    const onAChanged = useCallback((value: string) => {
        setATxt(value);

        if (!value) {
            setA(0);
        } else {
            setA(+value);
        }
    }, [setA]);

    const onBChanged = useCallback((value: string) => {
        setBTxt(value);

        if (!value) {
            setB(0);
        } else {
            setB(+value);
        }
    }, [setB]);

    const message = result != null ? `The Result is ${result}` : null;

    return {
        a: aTxt,
        b: bTxt,
        message,
        setA: onAChanged,
        setB: onBChanged,
        onAEdited,
        onBEdited,
        add,
        multiply,
    };
}

const factory = (useComputeService: () => ComputeService) => () => use(useComputeService);

export function addAppViewModelToContainer(container: Container) {
    container.bind(AppViewModelToken).toResolvedValue(
        factory,
        [
            {
                serviceIdentifier: ComputeServiceToken,
            },
        ],
    ).inSingletonScope()
}

export default factory;