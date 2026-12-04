<?php

namespace App\Filament\Resources;

use App\Filament\Resources\PaymentResource\Pages;
use App\Models\Payment;
use App\Services\BillingService;
use Filament\Forms;
use Filament\Forms\Form;
use Filament\Resources\Resource;
use Filament\Tables;
use Filament\Tables\Table;

class PaymentResource extends Resource
{
    protected static ?string $model = Payment::class;
    protected static ?string $navigationIcon = 'heroicon-o-banknotes';
    protected static ?string $navigationLabel = 'Verifikasi Pembayaran';
    protected static ?string $modelLabel = 'Pembayaran';
    protected static ?string $pluralModelLabel = 'Pembayaran';
    protected static ?int $navigationSort = 3;

    public static function form(Form $form): Form
    {
        return $form->schema([
            Forms\Components\Select::make('bill_id')->label('Tagihan')->relationship('bill', 'id')->required()->searchable(),
            Forms\Components\Select::make('student_id')->label('Siswa')->relationship('student', 'name')->required()->searchable(),
            Forms\Components\Select::make('method')->label('Metode')->options(['cash' => 'Tunai', 'transfer' => 'Transfer'])->required(),
            Forms\Components\TextInput::make('amount_paid')->label('Nominal dibayar')->required()->numeric()->prefix('Rp'),
            Forms\Components\DatePicker::make('payment_date')->label('Tanggal bayar')->required(),
            Forms\Components\FileUpload::make('proof_image')->label('Bukti transfer')->image()->disk('public'),
            Forms\Components\Select::make('status')->label('Status')->options(['pending' => 'Menunggu Verifikasi', 'approved' => 'Disetujui', 'rejected' => 'Ditolak'])->required(),
            Forms\Components\Textarea::make('rejection_reason')->label('Alasan penolakan')->columnSpanFull(),
        ]);
    }

    public static function table(Table $table): Table
    {
        return $table->defaultSort('payment_date', 'desc')->columns([
            Tables\Columns\TextColumn::make('student.name')->label('Siswa')->searchable()->sortable(),
            Tables\Columns\TextColumn::make('bill.period_label')->label('Periode'),
            Tables\Columns\TextColumn::make('bill.category.name')->label('Kategori'),
            Tables\Columns\TextColumn::make('method_label')->label('Metode'),
            Tables\Columns\TextColumn::make('amount_paid')->label('Nominal')->money('IDR'),
            Tables\Columns\TextColumn::make('payment_date')->label('Tanggal')->date('d M Y'),
            Tables\Columns\ImageColumn::make('proof_image')->label('Bukti'),
            Tables\Columns\TextColumn::make('status_label')->label('Status')->badge()->color(fn (Payment $record) => match ($record->status) { 'approved' => 'success', 'rejected' => 'danger', default => 'warning' }),
        ])->filters([
            Tables\Filters\SelectFilter::make('status')->options(['pending' => 'Menunggu Verifikasi', 'approved' => 'Disetujui', 'rejected' => 'Ditolak']),
            Tables\Filters\SelectFilter::make('method')->options(['cash' => 'Tunai', 'transfer' => 'Transfer']),
        ])->actions([
            Tables\Actions\Action::make('setujui')
                ->label('Setujui')
                ->icon('heroicon-o-check')
                ->color('success')
                ->visible(fn (Payment $record): bool => $record->status === 'pending')
                ->requiresConfirmation()
                ->action(fn (Payment $record): Payment => app(BillingService::class)->verifyTransferPayment($record, auth()->user(), true)),
            Tables\Actions\Action::make('tolak')
                ->label('Tolak')
                ->icon('heroicon-o-x-mark')
                ->color('danger')
                ->visible(fn (Payment $record): bool => $record->status === 'pending')
                ->form([
                    Forms\Components\Textarea::make('rejection_reason')->label('Alasan penolakan')->required()->minLength(5),
                ])
                ->action(fn (Payment $record, array $data): Payment => app(BillingService::class)->verifyTransferPayment($record, auth()->user(), false, $data['rejection_reason'])),
            Tables\Actions\EditAction::make(),
        ])->bulkActions([
            Tables\Actions\BulkActionGroup::make([Tables\Actions\DeleteBulkAction::make()]),
        ]);
    }

    public static function getRelations(): array { return []; }
    public static function getPages(): array
    {
        return ['index' => Pages\ListPayments::route('/'), 'create' => Pages\CreatePayment::route('/create'), 'edit' => Pages\EditPayment::route('/{record}/edit')];
    }
}
