'use client';

import { useState } from 'react';
import { Button, ButtonProps } from '@mantine/core';
import { useRouter } from 'next/navigation';

interface LoadingButtonProps extends ButtonProps {
  href?: string;
  onClick?: (e: React.MouseEvent<HTMLButtonElement>) => void | Promise<void>;
  children: React.ReactNode;
}

export function LoadingButton({
  href,
  onClick,
  children,
  loading: externalLoading,
  disabled,
  component,
  ...props
}: LoadingButtonProps) {
  const [internalLoading, setInternalLoading] = useState(false);
  const router = useRouter();

  // Use external loading if provided, otherwise use internal
  const isLoading = externalLoading !== undefined ? externalLoading : internalLoading;

  // If component is provided (like component={Link}), don't manage loading/navigation
  // The Link component will handle navigation itself
  if (component) {
    const componentProps: any = {
      ...props,
      component,
      loading: externalLoading,
      disabled,
      onClick,
    };

    // Only pass href if it's defined
    if (href !== undefined) {
      componentProps.href = href;
    }

    return <Button {...componentProps}>{children}</Button>;
  }

  const handleClick = async (e: React.MouseEvent<HTMLButtonElement>) => {
    // Don't do anything if already loading or disabled
    if (isLoading || disabled) {
      e.preventDefault();
      return;
    }

    try {
      // Set loading if we're managing it internally
      if (externalLoading === undefined) {
        setInternalLoading(true);
      }

      // Execute onClick if provided
      if (onClick) {
        const result = onClick(e);
        // If onClick returns a promise, wait for it
        if (result instanceof Promise) {
          await result;
        }
      }

      // Navigate if href is provided
      if (href && !e.defaultPrevented) {
        router.push(href);
        // Keep loading state active during navigation
        // NavigationProgress will show the top bar
        return;
      }
    } catch (error) {
      console.error('Button action error:', error);
    } finally {
      // Only reset internal loading if no href (navigation keeps it active)
      if (!href && externalLoading === undefined) {
        // Small delay to show feedback
        setTimeout(() => {
          setInternalLoading(false);
        }, 300);
      }
    }
  };

  return (
    <Button
      {...props}
      loading={isLoading}
      disabled={disabled || isLoading}
      onClick={handleClick}
    >
      {children}
    </Button>
  );
}
