interface IProps {
  amount: string | null;
  currency: string;
  fallback?: string;
}

const OrderMoney = ({ amount, currency, fallback }: IProps) =>
  amount === null ? (fallback ?? null) : <><bdi dir="ltr">{amount}</bdi> {currency}</>;

export default OrderMoney;
