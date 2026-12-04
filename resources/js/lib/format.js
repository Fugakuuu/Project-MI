export function formatRupiah(amount) {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        maximumFractionDigits: 0,
    }).format(Number(amount || 0));
}

export function getBillStatusVariant(status) {
    switch (status) {
        case 'paid':
            return 'success';
        case 'pending':
            return 'warning';
        case 'rejected':
            return 'destructive';
        default:
            return 'secondary';
    }
}

export function getPaymentStatusVariant(status) {
    switch (status) {
        case 'approved':
            return 'success';
        case 'rejected':
            return 'destructive';
        default:
            return 'warning';
    }
}
