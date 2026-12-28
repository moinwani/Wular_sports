import { FC, useState, useMemo } from 'react';
import { useAllOrders } from '../../hooks/useOrders';
import { updateOrderStatus, updatePaymentStatus, searchOrders, filterOrdersByStatus, adminOrderEmails, describeEmail, EmailStatus } from '../../services/admin';
import { keyFor } from '../../services/customers';
import { Icon } from '../common/Icon';
import { useAdminData } from '../../hooks/useAdminData';
import { OrderSource } from './OrderSource';
import { UnpaidOrder } from './UnpaidOrder';
import { browserAndDevice } from '../../lib/browserName';

/** A website order whose buyer never finished paying (not even a COD booking) */
const isUnpaid = (o: any) => o.status === 'pending' && o.channel !== 'whatsapp';
/** What "payment pending" means for this order */
const pendingPayment = (o: any) => (isUnpaid(o) ? 'Not paid' : o.paymentMethod === 'cod' ? 'Due at the door' : 'Pending');

/** WhatsApp link asking a delivered customer to review their bat */
const buildReviewRequestLink = (order: any): string => {
    const number = String(order.customerPhone || '').replace(/\D/g, '');
    const firstName = (order.customerName || '').split(' ')[0];
    const productId = order.items?.[0]?.productId || '';
    const productName = order.items?.[0]?.productName || 'your bat';
    const message =
        `Hi ${firstName}! This is Wular Sports 🏏\n\n` +
        `Hope you're loving your ${productName}! Would you take 30 seconds to rate it? ` +
        `It really helps our small Kashmiri workshop:\n\n` +
        `https://wularsports.com/review?product=${productId}\n\n` +
        `Thank you! 🙏`;
    return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
};

export const OrdersManagement: FC = () => {
    const { orders, loading, error } = useAllOrders();
    const { openRecordSale, customers, contact } = useAdminData();
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState('all');
    const [selectedRaw, setSelectedOrderState] = useState<any>(null);
    // Always the live version — status changes and "mark paid" show up straight away
    const selectedOrder = selectedRaw ? (orders.find((o: any) => o.id === selectedRaw.id) || selectedRaw) : null;
    const [updating, setUpdating] = useState(false);
    const [emailAction, setEmailAction] = useState<{ busy: boolean; emails?: EmailStatus; error?: string }>({ busy: false });

    const setSelectedOrder = (order: any) => {
        setEmailAction({ busy: false });
        setSelectedOrderState(order);
    };

    const runEmailAction = async (action: 'confirm' | 'resend') => {
        setEmailAction({ busy: true });
        const result = await adminOrderEmails(action, selectedOrder.id);
        setEmailAction({ busy: false, ...result });
    };

    const filteredOrders = useMemo(() => {
        let result = orders;
        result = filterOrdersByStatus(result, statusFilter);
        result = searchOrders(result, searchTerm);
        return result;
    }, [orders, statusFilter, searchTerm]);

    const handleStatusUpdate = async (orderId: string, newStatus: string) => {
        const order = orders.find((o: any) => o.id === orderId);
        // One mis-tap shouldn't cancel a paid order
        if (newStatus === 'cancelled' && order && order.status !== 'pending'
            && !confirm(`Cancel ${order.customerName || 'this'}’s order? It’s marked as paid — remember to refund the customer if needed.`)) return;
        const o: any = order;
        if (o && isUnpaid(o) && ['processing', 'shipped', 'delivered'].includes(newStatus)
            && !confirm(`${o.customerName || 'This customer'} never finished paying for this order${o.paymentMethod === 'cod' ? ' (the ₹' + Number(o.bookingAmount || 0).toLocaleString('en-IN') + ' COD booking wasn’t paid)' : ''}. Mark it as ${newStatus} anyway?`)) return;
        setUpdating(true);
        try {
            await updateOrderStatus(orderId, newStatus);
            alert('Order status updated successfully!');
        } catch {
            alert('Failed to update order status');
        } finally {
            setUpdating(false);
        }
    };

    const handlePaymentUpdate = async (orderId: string, newPaymentStatus: string) => {
        setUpdating(true);
        try {
            await updatePaymentStatus(orderId, newPaymentStatus);
            alert('Payment status updated successfully!');
        } catch {
            alert('Failed to update payment status');
        } finally {
            setUpdating(false);
        }
    };

    /** The "finish your order" message, through the shared contact log, so Today knows they were asked */
    const messageUnpaid = (order: any) => {
        const c = customers.find(x => x.key === keyFor(order.customerPhone, order.customerEmail));
        if (!c || !contact(c, 'checkout_recovery')) alert(`WhatsApp can’t open this number: ${order.customerPhone}`);
    };

    if (loading) {
        return (
            <div className="admin-loading">
                <div className="loading-spinner"></div>
                <p>Loading orders...</p>
            </div>
        );
    }

    if (error) {
        return (
            <div className="admin-error">
                <p>Error loading orders: {error}</p>
            </div>
        );
    }

    return (
        <div className="orders-management">
            <div className="management-header">
                <h1>Orders Management</h1>
                <p className="order-count">{filteredOrders.length} orders</p>
                <button className="btn crm-btn-wa" onClick={() => openRecordSale()}>
                    <Icon name="fa-whatsapp" /> Record WhatsApp sale
                </button>
            </div>

            <div className="orders-filters">
                <input
                    type="text"
                    placeholder="Search by name, phone, email or order number…"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="search-input"
                />

                <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="status-filter"
                >
                    <option value="all">All Status</option>
                    <option value="pending">Not paid</option>
                    <option value="confirmed">Confirmed</option>
                    <option value="processing">Processing</option>
                    <option value="shipped">Shipped</option>
                    <option value="delivered">Delivered</option>
                    <option value="cancelled">Cancelled</option>
                </select>
            </div>

            {filteredOrders.length === 0 ? (
                <div className="empty-state">
                    <Icon name="fa-inbox" style={{ fontSize: '48px', color: '#666' }} />
                    <p>No orders found</p>
                </div>
            ) : (
                <div className="orders-table-container">
                    <table className="admin-table orders-table">
                        <thead>
                            <tr>
                                <th>Order #</th>
                                <th>Customer</th>
                                <th>Items</th>
                                <th>Total</th>
                                <th>Status</th>
                                <th>Payment</th>
                                <th>Date</th>
                                <th>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredOrders.map((order: any) => (
                                <tr key={order.id} onClick={() => setSelectedOrder(order)}>
                                    <td className="order-number">{order.needsReview && <span title={`Payment check failed: ${order.needsReview}`}>⚠️ </span>}{order.orderNumber || order.id.slice(0, 8)}</td>
                                    <td>
                                        <div className="customer-cell">
                                            <strong>{order.customerName}</strong>
                                            <span className="customer-email">{order.customerEmail}</span>
                                        </div>
                                    </td>
                                    <td>{order.items?.length || 0} items</td>
                                    <td className="order-total">₹{order.total?.toLocaleString()}{order.currency === 'USD' && <><br />(${order.usdTotal} paid)</>}</td>
                                    <td>
                                        <select
                                            value={order.status}
                                            onChange={(e) => {
                                                e.stopPropagation();
                                                handleStatusUpdate(order.id, e.target.value);
                                            }}
                                            className={`status-select status-${order.status}`}
                                            disabled={updating}
                                            onClick={(e) => e.stopPropagation()}
                                        >
                                            <option value="pending">{isUnpaid(order) ? 'Not paid' : 'Pending'}</option>
                                            <option value="confirmed">Confirmed</option>
                                            <option value="processing">Processing</option>
                                            <option value="shipped">Shipped</option>
                                            <option value="delivered">Delivered</option>
                                            <option value="cancelled">Cancelled</option>
                                        </select>
                                    </td>
                                    <td>
                                        <select
                                            value={order.paymentStatus}
                                            onChange={(e) => {
                                                e.stopPropagation();
                                                handlePaymentUpdate(order.id, e.target.value);
                                            }}
                                            className={`status-select payment-${order.paymentStatus}`}
                                            disabled={updating}
                                            onClick={(e) => e.stopPropagation()}
                                        >
                                            <option value="pending">{pendingPayment(order)}</option>
                                            <option value="completed">Completed</option>
                                            <option value="failed">Failed</option>
                                        </select>
                                    </td>
                                    <td className="order-date">
                                        {order.createdAt ? new Date(order.createdAt).toLocaleDateString() : 'N/A'}
                                    </td>
                                    <td>
                                        <div style={{ display: 'flex', gap: '0.5rem' }}>
                                            <button
                                                className="btn-view"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    setSelectedOrder(order);
                                                }}
                                            >
                                                <Icon name="fa-eye" />
                                            </button>
                                            {order.status === 'delivered' && order.customerPhone && (
                                                <a
                                                    href={buildReviewRequestLink(order)}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="btn-view"
                                                    title="Ask this customer for a review on WhatsApp"
                                                    style={{ backgroundColor: '#25D366' }}
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        // Send through the shared contact log, so Today's "Ask for reviews" knows they were asked
                                                        const c = customers.find(x => x.key === keyFor(order.customerPhone, order.customerEmail));
                                                        if (c && contact(c, 'review_request')) e.preventDefault();
                                                    }}
                                                >
                                                    <Icon name="fa-star" />
                                                </a>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {/* Order Details Modal */}
            {selectedOrder && (
                <div className="modal-overlay" onClick={() => setSelectedOrder(null)}>
                    <div className="modal-content order-details-modal" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-header">
                            <h2>Order Details</h2>
                            <button className="modal-close" onClick={() => setSelectedOrder(null)}>
                                <Icon name="fa-times" />
                            </button>
                        </div>

                        <div className="modal-body">
                            {selectedOrder.needsReview && (
                                <p className="order-flag">⚠️ Payment check failed: {selectedOrder.needsReview}. This order was NOT marked paid — check it in your Razorpay dashboard before packing anything.</p>
                            )}
                            {isUnpaid(selectedOrder) && !selectedOrder.needsReview && selectedOrder.razorpayOrderId && (
                                <UnpaidOrder key={selectedOrder.id} order={selectedOrder} onMessage={() => messageUnpaid(selectedOrder)} />
                            )}
                            {selectedOrder.reopenedAfterPayment && (
                                <p className="order-flag order-flag--info">This order had been cancelled, but the customer’s payment came through — it was moved back to Confirmed.</p>
                            )}
                            <div className="order-detail-section">
                                <h3>Order Information</h3>
                                <p><strong>Order Number:</strong> {selectedOrder.orderNumber || selectedOrder.id}</p>
                                <p><strong>Date:</strong> {selectedOrder.createdAt ? new Date(selectedOrder.createdAt).toLocaleString() : 'N/A'}</p>
                                <p><strong>Status:</strong> <span className={`status-badge status-${selectedOrder.status}`}>{isUnpaid(selectedOrder) ? 'Not paid' : selectedOrder.status}</span></p>
                                <p><strong>Payment Status:</strong> <span className={`status-badge payment-${selectedOrder.paymentStatus}`}>{selectedOrder.paymentStatus === 'pending' ? pendingPayment(selectedOrder) : selectedOrder.paymentStatus}</span></p>
                                <p><strong>Payment Method:</strong> {selectedOrder.paymentMethod}</p>
                                {selectedOrder.client?.userAgent && (
                                    <p><strong>Browser:</strong> {browserAndDevice(selectedOrder.client.userAgent)}</p>
                                )}
                                {selectedOrder.razorpayOrderId && (
                                    <p><strong>Razorpay Order ID:</strong> {selectedOrder.razorpayOrderId}</p>
                                )}
                                {(selectedOrder.razorpayPaymentId || selectedOrder.paymentId) && (
                                    <p><strong>Razorpay Payment ID:</strong> {selectedOrder.razorpayPaymentId || selectedOrder.paymentId}</p>
                                )}
                            </div>

                            <div className="order-detail-section">
                                <h3>Where this sale came from</h3>
                                <OrderSource key={selectedOrder.id} order={orders.find(o => o.id === selectedOrder.id) || selectedOrder} />
                            </div>

                            {selectedOrder.channel === 'whatsapp' ? (
                                <div className="order-detail-section">
                                    <h3>WhatsApp sale</h3>
                                    <p>{selectedOrder.recordedBy === 'admin' ? 'Recorded by you from a WhatsApp chat' : 'Sold on WhatsApp'} · paid by {selectedOrder.paymentMode || selectedOrder.paymentMethod}.</p>
                                    {selectedOrder.notes && <p><strong>Notes:</strong> {selectedOrder.notes}</p>}
                                </div>
                            ) : (
                            <div className="order-detail-section">
                                <h3>Order Emails</h3>
                                {(() => {
                                    const status = emailAction.emails || selectedOrder.emailStatus || {};
                                    return (
                                        <>
                                            <p><strong>Your notification:</strong> {describeEmail(status.admin)}</p>
                                            <p><strong>Customer confirmation:</strong> {selectedOrder.customerEmail ? describeEmail(status.customer) : 'no email given'}</p>
                                        </>
                                    );
                                })()}
                                {emailAction.error && <p className="email-health__result bad">✗ {emailAction.error}</p>}
                                {selectedOrder.status === 'pending' ? (
                                    <button
                                        className="btn"
                                        disabled={emailAction.busy}
                                        onClick={() => {
                                            if (confirm('Only do this if Razorpay shows this order as PAID. Mark it confirmed and send the order emails?')) {
                                                runEmailAction('confirm');
                                            }
                                        }}
                                    >
                                        <Icon name="fa-check-circle" /> {emailAction.busy ? 'Working…' : 'Payment received — mark paid & send emails'}
                                    </button>
                                ) : (
                                    <button className="btn" disabled={emailAction.busy} onClick={() => runEmailAction('resend')}>
                                        <Icon name="fa-envelope" /> {emailAction.busy ? 'Sending…' : 'Resend order emails'}
                                    </button>
                                )}
                            </div>
                            )}

                            <div className="order-detail-section">
                                <h3>Customer Information</h3>
                                <p><strong>Name:</strong> {selectedOrder.customerName}</p>
                                <p><strong>Email:</strong> {selectedOrder.customerEmail}</p>
                                <p><strong>Phone:</strong> {selectedOrder.customerPhone}</p>
                                <p><strong>Address:</strong><br />
                                    {selectedOrder.customerAddress?.street}<br />
                                    {selectedOrder.customerAddress?.city}, {selectedOrder.customerAddress?.state} {selectedOrder.customerAddress?.pincode}<br />
                                    {selectedOrder.customerAddress?.country || 'India'}
                                </p>
                            </div>

                            <div className="order-detail-section">
                                <h3>Items ({selectedOrder.items?.length || 0})</h3>
                                {selectedOrder.items?.map((item: any, index: number) => (
                                    <div key={index} className="order-item-row">
                                        <span>{item.productName} {item.size ? `(${item.size})` : ''}</span>
                                        <span>Qty: {item.quantity}</span>
                                        <span>₹{item.price?.toLocaleString()}</span>
                                    </div>
                                ))}
                                {selectedOrder.discount > 0 && (
                                    <div className="order-item-row">
                                        <span>Coupon {selectedOrder.couponCode || ''}</span>
                                        <span></span>
                                        <span>−₹{Number(selectedOrder.discount).toLocaleString('en-IN')}</span>
                                    </div>
                                )}
                                {selectedOrder.deliveryCharge > 0 && (
                                    <div className="order-item-row">
                                        <span>Delivery to {selectedOrder.customerAddress?.country}</span>
                                        <span></span>
                                        <span>₹{Number(selectedOrder.deliveryCharge).toLocaleString('en-IN')}</span>
                                    </div>
                                )}
                                {selectedOrder.currency === 'USD' && (
                                    <div className="order-item-row">
                                        <span>{selectedOrder.status === 'pending' ? 'To be paid' : 'Paid'} in US dollars (duty not included)</span>
                                        <span></span>
                                        <span>${selectedOrder.usdTotal}</span>
                                    </div>
                                )}
                                <div className="order-total-row">
                                    <strong>Total:</strong>
                                    <strong>₹{selectedOrder.total?.toLocaleString('en-IN')}</strong>
                                </div>
                                {selectedOrder.paymentMethod === 'cod' && selectedOrder.channel !== 'whatsapp' && (
                                    <div className="order-cod-box">
                                        {selectedOrder.status === 'pending'
                                            ? <p className="order-cod-unpaid"><span>Booking NOT paid — checkout wasn’t finished</span><span>₹{Number(selectedOrder.bookingAmount || 0).toLocaleString('en-IN')}</span></p>
                                            : <p><span>Booking paid online</span><span>₹{Number(selectedOrder.bookingAmount || 0).toLocaleString('en-IN')}</span></p>}
                                        <p><span>COD fee (5%)</span><span>₹{Number(selectedOrder.codFee || 0).toLocaleString('en-IN')}</span></p>
                                        <p><strong>Collect at the door</strong><strong>₹{Number(selectedOrder.totalAtDoor || 0).toLocaleString('en-IN')}</strong></p>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};
