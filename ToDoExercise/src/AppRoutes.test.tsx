import { screen } from '@testing-library/react';
import { makeTodo, renderWithStore } from './test/utils';
import AppRoutes from './AppRoutes';

describe('AppRoutes', () => {
  it('shows the task list and navigates to the metrics page', async () => {
    const { user } = renderWithStore(<AppRoutes />, [makeTodo({ title: 'My task' })]);

    expect(await screen.findByText('My task')).toBeInTheDocument();
    await user.click(screen.getByRole('tab', { name: 'Metrics' }));
    expect(await screen.findByRole('heading', { name: 'Metrics' })).toBeInTheDocument();
    expect(screen.getByLabelText('Open tasks')).toHaveTextContent('1');
  });
});
