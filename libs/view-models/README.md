# react-inversify-view-models

A lightweight ViewModel and dependency injection layer for React built on top of Inversify.

Treat React hooks as injectable services. Register hook factories in an Inversify container, compose hooks through dependency injection, and resolve ViewModels or application services using strongly typed service identifiers.

## Features

- ✅ Type-safe ViewModel resolution
- ✅ React hook-based architecture
- ✅ Inversify integration
- ✅ Dependency injection between ViewModels and services
- ✅ Strong TypeScript support
- ✅ Excellent testability
- ✅ Minimal API surface
- ✅ No decorators required

## Installation

```bash
npm install @panjoh/react-inversify-view-models inversify
```

## Core Idea

A ViewModel is simply a React hook.

Instead of importing hooks directly:

```ts
const vm = useAppViewModel();
```

you register the hook in an Inversify container and resolve it through a typed token:

```ts
const vm = useViewModel(AppViewModelToken);
```

This enables:

- dependency injection
- swapping implementations
- easier testing
- separation between UI and business logic

### How Resolution Works

```text
Component
    │
    ▼
useViewModel(AppViewModelToken)
    │
    ▼
Container.get(AppViewModelToken)
    │
    ▼
Hook Factory
    │
    └── useComputeService()
             │
             ▼
      ComputeService
             │
             ▼
        AppViewModel
             │
             ▼
      State + Actions
             │
             ▼
         Component
```

The container does not resolve ViewModel instances. It resolves hook factories. This allows ViewModels and their dependencies to remain idiomatic React hooks while still benefiting from Inversify's dependency injection capabilities.

---

## Creating Service Identifiers

Create strongly typed service identifiers for services and ViewModels.

```ts
import { createHookServiceIdentifier } from '@panjoh/react-inversify-view-models';

export type ComputeService = {
    a: number;
    b: number;
    result: number | null;
    setA(value: number): void;
    setB(value: number): void;
    add(): void;
    multiply(): void;
};

export const ComputeServiceToken =
    createHookServiceIdentifier<[], ComputeService>(
        'compute-service-token'
    );
```

A ViewModel identifier looks the same:

```ts
export type AppViewModel = {
    message: string | null;
    add(): void;
    multiply(): void;
};

export const AppViewModelToken =
    createHookServiceIdentifier<[], AppViewModel>(
        'app-vm-token'
    );
```

---

## Creating a Service

A service is simply a hook.

```ts
function useComputeService(): ComputeService {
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
    };
}
```

Register it with Inversify:

```ts
container
    .bind(ComputeServiceToken)
    .toConstantValue(useComputeService);
```

---

## Creating a ViewModel

ViewModels can depend on other registered hook services.

```ts
function useAppViewModel(
    useComputeService: () => ComputeService
): AppViewModel {

    const {
        result,
        add,
        multiply,
    } = useComputeService();

    return {
        message:
            result != null
                ? `The Result is ${result}`
                : null,
        add,
        multiply,
    };
}
```

Create a factory that produces the ViewModel hook:

```ts
const factory =
    (useComputeService: () => ComputeService) =>
    () =>
        useAppViewModel(useComputeService);
```

Register the ViewModel:

```ts
container
    .bind(AppViewModelToken)
    .toResolvedValue(
        factory,
        [
            {
                serviceIdentifier:
                    ComputeServiceToken,
            },
        ]
    )
    .inSingletonScope();
```
This pattern is not limited to ViewModels. Since services are also represented as hooks, service hooks can depend on other service hooks using the same dependency injection mechanism.

```ts
const serviceAFactory = 
    (useServiceB: () => ServiceB) =>
    () => 
        useServiceA(useServiceB)

container
    .bind(ServiceAToken)
    .toResolvedValue(
        serviceAFactory,
        [
            {
                serviceIdentifier:
                    ServiceBToken
            },
        ],
    ),
```

```text
ViewModel
    │
    ▼
Service A
    │
    ▼
Service B
    │
    ▼
Service C
```

Any level of composition is possible as long as the resulting dependency graph remains compatible with React's Rules of Hooks.

---

## Providing the Container

Create and configure your container.

```ts
const container = new Container();

addComputeServiceToContainer(container);
addAppViewModelToContainer(container);
```

Provide it to your React tree.

```tsx
import {
    DiContainerProvider,
} from '@panjoh/react-inversify-view-models';

<DiContainerProvider value={container}>
    <App />
</DiContainerProvider>
```

---

## Consuming a ViewModel

Resolve a ViewModel directly from your component.

```tsx
import { useViewModel }
    from '@panjoh/react-inversify-view-models';

function useAppViewModel() {
    return useViewModel(AppViewModelToken);
}
```

```tsx
function App() {

    const {
        message,
        add,
        multiply,
    } = useAppViewModel();

    return (
        <>
            <button onClick={add}>
                Add
            </button>

            <button onClick={multiply}>
                Multiply
            </button>

            {message}
        </>
    );
}
```

---

## Passing Parameters

Service identifiers support typed arguments.

```ts
type UserViewModel = {
    name: string;
};

const UserViewModelToken =
    createHookServiceIdentifier<
        [string],
        UserViewModel
    >('user-view-model');
```

Consume it:

```ts
const vm =
    useViewModel(
        UserViewModelToken,
        userId
    );
```

TypeScript will enforce argument types automatically.

---

## When Should I Use This?

This library is useful when:

- your React application already uses Inversify
- you prefer MVVM-style architectures
- hooks have complex dependencies
- you want easy replacement of implementations for testing
- you want a central composition root for React services

It is probably unnecessary for small applications where hooks can be imported directly without creating tight coupling.

## API

### createHookServiceIdentifier

Creates a strongly typed service identifier.

```ts
createHookServiceIdentifier<A, VM>(
    description: string
)
```

#### Parameters

| Name | Description |
|------|-------------|
| description | Human-readable identifier name |

#### Returns

```ts
HookServiceIdentifier<A, VM>
```

---

### useViewModel

Resolves a registered hook factory and executes it.

```ts
useViewModel(token, ...args)
```

#### Parameters

| Name | Description |
|------|-------------|
| token | Service identifier |
| args | Arguments forwarded to the resolved hook |

#### Returns

The ViewModel instance returned by the resolved hook.

---

### DiContainerProvider

React provider used to expose an Inversify container.

```tsx
<DiContainerProvider value={container}>
    {children}
</DiContainerProvider>
```

---

## Testing

Since ViewModels receive dependencies through injection, they can be tested independently.

```ts
const computeServiceMock = {
    a: 0,
    b: 0,
    result: null,
    setA: vi.fn(),
    setB: vi.fn(),
    add: vi.fn(),
    multiply: vi.fn(),
};
```

Inject the mock:

```ts
const useViewModel =
    AppViewModelFactory(
        () => computeServiceMock
    );
```

Test the ViewModel without configuring a container:

```ts
const { result } =
    renderHook(useViewModel);

result.current.multiply();

expect(
    computeServiceMock.multiply
).toHaveBeenCalledOnce();
```

---

## Why?

React hooks are an excellent unit for encapsulating state and behavior.

Inversify is an excellent tool for wiring dependencies.

This library combines both approaches by treating hooks as injectable services, enabling MVVM-style architectures while remaining completely aligned with React's hook model.

## License

ISC