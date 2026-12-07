import { useId } from "react";
import { AppViewModelToken } from "./lib/view-model-declarations";
import { useViewModel } from "@panjoh/react-inversify-view-models";

function useAppViewModel() {
  return useViewModel(AppViewModelToken);
}

function App() {
  const { a, b, message, onAEdited, onBEdited, setA, setB, add, multiply} = useAppViewModel();
  const aInputId = useId();
  const bInputId = useId();

  return (
    <div className='app-container'>
      <div className='inputs'>
        <div className='input-a-box'>
          <label htmlFor={aInputId}>A: </label>
          <input 
            id={aInputId} 
            type="number"
            value={a}
            onChange={e => setA(e.target.value)}
            onBlur={onAEdited}/>
        </div>
        <div className='input-b-box'>
          <label htmlFor={bInputId}>B: </label>
          <input 
            id={bInputId}
            type="number"
            value={b}
            onChange={e => setB(e.target.value)}
            onBlur={onBEdited}/>
        </div>
        <div className="buttons-container">
          <button onClick={add}>Add</button>
          <button onClick={multiply}>Multiply</button>
        </div>
        {message != null ?
          <div className="message-box">
            {message}
          </div> :
          undefined
        }
      </div>
    </div>
  )
}

export default App
