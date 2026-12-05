<?php

namespace App\Support;

use App\Models\User;
use Illuminate\Database\Eloquent\Builder;

/**
 * The approval requests waiting on a reviewer: the caller's approval role, addressed to nobody in particular or to the
 * caller. The approvals list and the dean's graphs both use this, so the number a graph shows is the number the list holds.
 */
final class AwaitingApprovals
{
    public static function forReviewer(Builder $query, User $user): void
    {
        $query->where('required_role', $user->approvalRole())
            ->where(fn ($assigned) => $assigned->whereNull('assigned_approver')->orWhere('assigned_approver', $user->school_id));
    }

    /** @param  array<int, int>  $organizationIds */
    public static function forCollegeReviewer(Builder $query, User $user, array $organizationIds): void
    {
        self::forReviewer($query, $user);
        $query->whereIn('organization_id', $organizationIds);
    }
}
