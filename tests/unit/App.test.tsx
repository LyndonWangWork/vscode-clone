import { render } from '@testing-library/react';
import App from '../../src/renderer/App';

describe('App', () => {
  it('should render without crashing', () => {
    const { container } = render(<App />);
    expect(container).toBeInTheDocument();
  });
});
