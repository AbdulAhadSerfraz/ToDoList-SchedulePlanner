import React from 'react';
import { render, fireEvent, screen } from '@testing-library/react-native';
import Button from '../Button';

describe('Button Component', () => {
  it('renders correctly with default props', () => {
    const onPressMock = jest.fn();
    render(<Button title="Test Button" onPress={onPressMock} />);
    
    expect(screen.getByText('Test Button')).toBeTruthy();
  });

  it('calls onPress when pressed', () => {
    const onPressMock = jest.fn();
    render(<Button title="Test Button" onPress={onPressMock} />);
    
    fireEvent.press(screen.getByText('Test Button'));
    expect(onPressMock).toHaveBeenCalledTimes(1);
  });

  it('does not call onPress when disabled', () => {
    const onPressMock = jest.fn();
    render(<Button title="Test Button" onPress={onPressMock} disabled />);
    
    fireEvent.press(screen.getByText('Test Button'));
    expect(onPressMock).not.toHaveBeenCalled();
  });

  it('renders loading state', () => {
    const onPressMock = jest.fn();
    render(<Button title="Test Button" onPress={onPressMock} loading />);
    
    expect(screen.queryByText('Test Button')).toBeNull();
  });

  it('applies accessibility props', () => {
    const onPressMock = jest.fn();
    render(
      <Button 
        title="Test Button" 
        onPress={onPressMock}
        accessibilityLabel="Custom Label"
        accessibilityHint="Custom Hint"
        testID="test-button"
      />
    );
    
    const button = screen.getByLabelText('Custom Label');
    expect(button).toBeTruthy();
  });

  it('renders different variants', () => {
    const onPressMock = jest.fn();
    const { rerender } = render(
      <Button title="Test" onPress={onPressMock} variant="primary" />
    );
    expect(screen.getByText('Test')).toBeTruthy();
    
    rerender(<Button title="Test" onPress={onPressMock} variant="secondary" />);
    expect(screen.getByText('Test')).toBeTruthy();
    
    rerender(<Button title="Test" onPress={onPressMock} variant="outline" />);
    expect(screen.getByText('Test')).toBeTruthy();
    
    rerender(<Button title="Test" onPress={onPressMock} variant="ghost" />);
    expect(screen.getByText('Test')).toBeTruthy();
  });

  it('renders different sizes', () => {
    const onPressMock = jest.fn();
    const { rerender } = render(
      <Button title="Test" onPress={onPressMock} size="sm" />
    );
    expect(screen.getByText('Test')).toBeTruthy();
    
    rerender(<Button title="Test" onPress={onPressMock} size="md" />);
    expect(screen.getByText('Test')).toBeTruthy();
    
    rerender(<Button title="Test" onPress={onPressMock} size="lg" />);
    expect(screen.getByText('Test')).toBeTruthy();
  });
});
