<?php

namespace App\Filament\Widgets;

use App\Models\Bill;
use App\Models\ClassRoom;
use App\Models\Payment;
use App\Models\Student;
use Filament\Widgets\Widget;

class AdminOverview extends Widget
{
    protected static string $view = 'filament.widgets.ringkasan-admin';

    protected int|string|array $columnSpan = 'full';

    protected static ?int $sort = 1;

    protected static bool $isLazy = false;

    protected function getViewData(): array
    {
        $month = now()->month;
        $year = now()->year;
        $studentCount = Student::count();
        $paidBillIds = Bill::query()
            ->where('month', $month)
            ->where('year', $year)
            ->where('status', 'paid')
            ->pluck('student_id')
            ->unique();
        $paidStudentCount = $paidBillIds->count();
        $monthName = Bill::MONTHS[$month] ?? now()->translatedFormat('F');
        $totalArrears = Bill::query()->whereIn('status', ['unpaid', 'rejected'])->sum('amount');
        $monthlyIncome = Payment::query()
            ->where('status', 'approved')
            ->whereYear('payment_date', $year)
            ->whereMonth('payment_date', $month)
            ->sum('amount_paid');

        $monthlyBills = Bill::query()
            ->where('year', $year)
            ->where('status', 'paid')
            ->selectRaw('month, SUM(amount) as total')
            ->groupBy('month')
            ->pluck('total', 'month');
        $largestMonthlyBill = max(1, (float) $monthlyBills->max());

        $classProgress = ClassRoom::query()
            ->withCount('students')
            ->orderBy('name')
            ->get()
            ->map(function (ClassRoom $classRoom) use ($month, $year) {
                $total = $classRoom->students_count;
                $paid = Bill::query()
                    ->where('month', $month)
                    ->where('year', $year)
                    ->where('status', 'paid')
                    ->whereHas('student', fn ($query) => $query->where('class_id', $classRoom->id))
                    ->distinct('student_id')
                    ->count('student_id');

                return [
                    'name' => $classRoom->name,
                    'paid' => $paid,
                    'total' => $total,
                    'percentage' => $total ? (int) round(($paid / $total) * 100) : 0,
                ];
            });

        $recentPayments = Payment::query()
            ->with(['student.classRoom', 'bill.category'])
            ->latest('payment_date')
            ->limit(6)
            ->get();

        return compact(
            'month',
            'year',
            'monthName',
            'studentCount',
            'paidStudentCount',
            'totalArrears',
            'monthlyIncome',
            'monthlyBills',
            'largestMonthlyBill',
            'classProgress',
            'recentPayments',
        );
    }
}
