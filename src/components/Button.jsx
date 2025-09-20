import { Button as AntButton } from 'antd';

export function Button({ children, ...props }) {
  return (
    <AntButton
      {...props}
      style={{
        borderRadius: 0,
        height: 32,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        ...props.style,
      }}
    >
      {children}
    </AntButton>
  );
}
