import type { ButtonHTMLAttributes, InputHTMLAttributes, ReactNode } from 'react';

const cx = (...classes: (string | false | undefined)[]) => classes.filter(Boolean).join(' ');

export const Button = ({ className, ...props }: ButtonHTMLAttributes<HTMLButtonElement>) => (
  <button
    className={cx(
      'rounded-md bg-zinc-900 px-4 py-2 text-sm font-medium text-white transition-colors',
      'hover:bg-zinc-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zinc-900',
      'disabled:cursor-not-allowed disabled:opacity-50',
      className,
    )}
    {...props}
  />
);

type FieldProps = InputHTMLAttributes<HTMLInputElement> & { label: string };

export const Field = ({ label, id, className, ...props }: FieldProps) => (
  <label htmlFor={id} className="flex flex-col gap-1 text-sm font-medium">
    {label}
    <input
      id={id}
      className={cx(
        'rounded-md border border-zinc-300 bg-white px-3 py-2 font-normal',
        'focus-visible:border-zinc-900 focus-visible:outline-none',
        className,
      )}
      {...props}
    />
  </label>
);

export const Card = ({ children, className }: { children: ReactNode; className?: string }) => (
  <section className={cx('rounded-lg border border-zinc-200 bg-white p-6', className)}>
    {children}
  </section>
);

export const ErrorText = ({ children }: { children: ReactNode }) =>
  children ? (
    <p role="alert" className="whitespace-pre-line text-sm text-red-700">
      {children}
    </p>
  ) : null;
