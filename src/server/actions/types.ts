/** Result of a form action, shown under the form. */
export interface ActionState {
  ok?: string;
  error?: string;
}

export const initialState: ActionState = {};
