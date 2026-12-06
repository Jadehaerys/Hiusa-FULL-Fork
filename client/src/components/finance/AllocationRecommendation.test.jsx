import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import AllocationRecommendation from './AllocationRecommendation';
import AllocationAtProposal from './AllocationAtProposal';
import { getAllocationPreview } from '../../services/financeService';

vi.mock('../../services/financeService', () => ({ getAllocationPreview: vi.fn() }));

const preview = (extra = {}) => ({
  data: {
    proposed_amount: 9000,
    recommended_allocation: 8000,
    safe_spending_limit: 8000,
    reserve_amount: 2000,
    forecast_risk: 'stable',
    risk_level: 'low',
    gap: 1000,
    within_recommendation: false,
    forecast_period: '2026-12',
    forecast_status: 'used',
    ...extra,
  },
});

const settle = () => act(async () => { await vi.advanceTimersByTimeAsync(450); });

function renderPanel(props = {}) {
  const onUseRecommended = vi.fn();
  const onOpenForecasting = vi.fn();
  render(<AllocationRecommendation amount="9000" eventId="" onUseRecommended={onUseRecommended} onOpenForecasting={onOpenForecasting} {...props} />);
  return { onUseRecommended, onOpenForecasting };
}

describe('AllocationRecommendation', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('shows a loading line, then the three figures and a risk badge with its words', async () => {
    vi.mocked(getAllocationPreview).mockResolvedValue(preview());
    renderPanel();

    expect(screen.getByRole('status')).toHaveTextContent('Checking the recommendation');
    expect(getAllocationPreview).not.toHaveBeenCalled();

    await settle();

    expect(getAllocationPreview).toHaveBeenCalledWith({ amount: 9000 });
    expect(screen.getByText('Recommended allocation', { selector: 'dt' }).nextSibling).toHaveTextContent('₱8,000.00');
    expect(screen.getByText('Safe spending limit').nextSibling).toHaveTextContent('₱8,000.00');
    expect(screen.getByText('Reserve').nextSibling).toHaveTextContent('₱2,000.00');
    expect(screen.getByText('Low risk')).toBeInTheDocument();
  });

  it('asks once for a burst of typing, 400ms after the last change, and sends the event', async () => {
    vi.mocked(getAllocationPreview).mockResolvedValue(preview());
    const { rerender } = render(<AllocationRecommendation amount="1" eventId="4" onUseRecommended={vi.fn()} />);
    await act(async () => { await vi.advanceTimersByTimeAsync(300); });
    rerender(<AllocationRecommendation amount="12" eventId="4" onUseRecommended={vi.fn()} />);
    await act(async () => { await vi.advanceTimersByTimeAsync(300); });
    expect(getAllocationPreview).not.toHaveBeenCalled();

    await act(async () => { await vi.advanceTimersByTimeAsync(150); });

    expect(getAllocationPreview).toHaveBeenCalledTimes(1);
    expect(getAllocationPreview).toHaveBeenCalledWith({ amount: 12, event_id: '4' });
  });

  it('says there is no forecast and sends the reader to the Forecast page', async () => {
    vi.mocked(getAllocationPreview).mockResolvedValue(preview({ forecast_status: 'missing', forecast_period: null }));
    const { onOpenForecasting } = renderPanel();
    await settle();

    expect(screen.getByText('No forecast yet. Generate one on the Forecast page to see a recommended allocation.')).toBeInTheDocument();
    expect(screen.queryByText('Use recommended amount')).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Open Forecast' }));
    expect(onOpenForecasting).toHaveBeenCalledTimes(1);
  });

  it('shows an error with a retry that asks again', async () => {
    vi.mocked(getAllocationPreview).mockRejectedValueOnce(new Error('offline')).mockResolvedValue(preview());
    renderPanel();
    await settle();

    expect(screen.getByRole('alert')).toHaveTextContent('The recommendation could not be loaded.');

    fireEvent.click(screen.getByRole('button', { name: 'Retry' }));
    await settle();

    expect(getAllocationPreview).toHaveBeenCalledTimes(2);
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(screen.getByText('Low risk')).toBeInTheDocument();
  });

  it('warns in pesos when the proposed amount is above the recommendation, and not when it is within it', async () => {
    vi.mocked(getAllocationPreview).mockResolvedValue(preview());
    const { rerender } = render(<AllocationRecommendation amount="9000" eventId="" onUseRecommended={vi.fn()} />);
    await settle();

    expect(screen.getByText('This amount is ₱1,000.00 above the recommended allocation.')).toBeInTheDocument();

    rerender(<AllocationRecommendation amount="7500" eventId="" onUseRecommended={vi.fn()} />);
    expect(screen.queryByText(/above the recommended allocation/)).not.toBeInTheDocument();
  });

  it('fills the amount with the recommended allocation', async () => {
    vi.mocked(getAllocationPreview).mockResolvedValue(preview());
    const { onUseRecommended } = renderPanel();
    await settle();

    fireEvent.click(screen.getByRole('button', { name: 'Use recommended amount' }));

    expect(onUseRecommended).toHaveBeenCalledWith('8000');
  });

  it('has nothing to fill when the recommendation is zero', async () => {
    vi.mocked(getAllocationPreview).mockResolvedValue(preview({ recommended_allocation: 0, safe_spending_limit: 0, reserve_amount: 0, risk_level: 'high' }));
    renderPanel({ amount: '' });
    await settle();

    expect(getAllocationPreview).toHaveBeenCalledWith({ amount: 0 });
    expect(screen.getByText('High risk')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Use recommended amount' })).toBeDisabled();
  });
});

describe('AllocationAtProposal', () => {
  const advice = { proposed_amount: 9000, recommended_allocation: 8000, forecast_status: 'used' };

  it('sets the proposed amount against what was recommended at proposal', () => {
    render(<AllocationAtProposal advice={advice} />);

    expect(screen.getByText('Proposed').nextSibling).toHaveTextContent('₱9,000.00');
    expect(screen.getByText('Recommended at proposal').nextSibling).toHaveTextContent('₱8,000.00');
    expect(screen.getByText('Difference').nextSibling).toHaveTextContent('₱1,000.00 above');
  });

  it('reads below and none for a proposal within the recommendation', () => {
    const { rerender } = render(<AllocationAtProposal advice={{ ...advice, proposed_amount: 7500 }} />);
    expect(screen.getByText('Difference').nextSibling).toHaveTextContent('₱500.00 below');

    rerender(<AllocationAtProposal advice={{ ...advice, proposed_amount: 8000 }} />);
    expect(screen.getByText('Difference').nextSibling).toHaveTextContent('None');
  });

  it('shows nothing for a budget proposed before the recommendation was kept', () => {
    const { container } = render(<AllocationAtProposal advice={null} />);

    expect(container).toBeEmptyDOMElement();
  });
});
