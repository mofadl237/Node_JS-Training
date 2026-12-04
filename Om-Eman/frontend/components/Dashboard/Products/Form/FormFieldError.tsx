import { FIELD_ERROR_CLASS } from "./formControlClass";

interface IProps {
  id: string;
  message: string;
}

const FormFieldError = ({ id, message }: IProps) => (
  <p id={id} className={FIELD_ERROR_CLASS}>
    {message}
  </p>
);

export default FormFieldError;
