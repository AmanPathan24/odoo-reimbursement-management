import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { format } from 'date-fns';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useAuth } from '../App';

export default function ExpenseDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { userRole } = useAuth();
  const [expense, setExpense] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  
  const fetchExpense = async () => {
    try {
      const res = await axios.get(`/api/expenses/${id}`);
      setExpense(res.data.data);
      setLoading(false);
    } catch (err) {
      console.error(err);
      setErrorMsg('Failed to load expense details.');
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchExpense();
  }, [id]);

  const handleApprove = async () => {
    try {
      setErrorMsg('');
      await axios.post(`/api/expenses/${id}/approve`, { comment: 'Approved from dashboard' });
      fetchExpense();
    } catch (err) {
      setErrorMsg('Approval failed. Please try again.');
    }
  };

  const handleReject = async () => {
    if (window.confirm('Reject: Are you sure you want to reject this expense?')) {
      try {
        setErrorMsg('');
        await axios.post(`/api/expenses/${id}/reject`, { comment: 'Rejected from dashboard' });
        fetchExpense();
      } catch (err) {
        setErrorMsg('Approval failed. Please try again.');
      }
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center p-8">
        <p className="text-14px">Loading...</p>
      </div>
    );
  }

  if (!expense && errorMsg) {
    return (
      <div className="text-destructive p-8 text-center">
        {errorMsg}
      </div>
    );
  }

  if (!expense) return null;

  const showActions = expense.status === 'pending' && userRole !== 'employee';

  return (
    <div className="max-w-3xl mx-auto space-y-6 xl:space-y-8">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Expense Details</h1>
        <Button variant="outline" onClick={() => navigate(-1)}>Back</Button>
      </div>

      {errorMsg && (
        <Card className="border-destructive bg-destructive/10">
          <CardContent className="p-4 text-destructive">
            {errorMsg}
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Detail Card */}
        <Card className="bg-secondary">
          <CardHeader>
            <div className="flex justify-between items-start">
              <div>
                <CardTitle className="text-20px font-semibold mb-2">{expense.description || 'No Description'}</CardTitle>
                <CardDescription className="text-14px">
                  Submitted on {format(new Date(expense.created_at), 'MMM dd, yyyy')}
                </CardDescription>
              </div>
              <Badge variant={expense.status === 'approved' ? 'default' : expense.status === 'rejected' ? 'destructive' : 'secondary'}>
                {expense.status.toUpperCase()}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <p className="text-14px font-medium opacity-70">Amount</p>
              <p className="text-24px font-bold">
                {expense.amount} {expense.currency}
              </p>
            </div>
            {expense.amount_in_base && (
              <div>
                <p className="text-14px font-medium opacity-70">Base Amount</p>
                <p className="text-16px">
                  {expense.amount_in_base} (Rate: {expense.fx_rate_used})
                </p>
              </div>
            )}
            
            <Separator />
            
            {showActions && (
              <div className="pt-2 flex gap-4">
                <Button className="bg-primary flex-1" onClick={handleApprove}>Approve</Button>
                <Button className="bg-destructive hover:bg-destructive/90 flex-1" onClick={handleReject}>Reject</Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Timeline Sequence */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Approval Status Timeline</CardTitle>
          </CardHeader>
          <CardContent>
            {(!expense.approval_actions || expense.approval_actions.length === 0) ? (
              <p className="text-14px opacity-70">No actions recorded yet.</p>
            ) : (
              <div className="space-y-4">
                {expense.approval_actions.map((action, index) => (
                  <div key={action.id || index} className="flex gap-4">
                    <div className="flex flex-col items-center">
                      <Avatar className="h-8 w-8">
                        <AvatarFallback>{action.approver_name ? action.approver_name.charAt(0) : 'U'}</AvatarFallback>
                      </Avatar>
                      {index !== expense.approval_actions.length - 1 && (
                        <div className="w-px h-full bg-border mt-2" />
                      )}
                    </div>
                    <div className="flex-1 pb-4">
                      <div className="flex justify-between items-start">
                        <p className="text-14px font-semibold">
                          {action.approver_name || 'System'} <span className="font-normal opacity-70">({action.approver_role || 'System'})</span>
                        </p>
                        <span className="text-14px opacity-70 text-right">
                          {format(new Date(action.acted_at), 'MMM dd, p')}
                        </span>
                      </div>
                      <p className="text-14px mt-1 capitalize font-medium text-foreground">
                        {action.action}
                      </p>
                      {action.comment && (
                        <p className="text-14px mt-1 italic opacity-80">"{action.comment}"</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
