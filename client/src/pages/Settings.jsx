import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../App';
import { Card, CardHeader, CardContent, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';

export default function Settings() {
  const { userRole } = useAuth();
  const navigate = useNavigate();
  const [rules, setRules] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Protect route
  useEffect(() => {
    if (userRole !== 'admin') {
      navigate('/');
    }
  }, [userRole, navigate]);

  const fetchRules = async () => {
    try {
      const res = await axios.get('/api/settings/rules');
      const loadedRules = res.data.data.map(rule => ({
        id: rule.id || Math.random().toString(),
        name: rule.name,
        amount_threshold: rule.amount_threshold,
        steps: (rule.steps || [])
          .filter(s => s.step_order !== null)
          .map(s => ({ order: s.step_order, role: s.required_role }))
      }));
      setRules(loadedRules);
      setLoading(false);
    } catch (err) {
      console.error(err);
      setErrorMsg('Failed to load settings.');
      setLoading(false);
    }
  };

  useEffect(() => {
    if (userRole === 'admin') fetchRules();
  }, [userRole]);

  const handleAddRule = () => {
    setRules([...rules, {
      id: Math.random().toString(),
      name: 'New Rule',
      amount_threshold: 0,
      steps: []
    }]);
  };

  const handleUpdateRule = (index, field, value) => {
    const updated = [...rules];
    if (field === 'amount_threshold') {
      updated[index][field] = Number(value);
    } else {
      updated[index][field] = value;
    }
    setRules(updated);
  };

  const handleRemoveRule = (index) => {
    const updated = [...rules];
    updated.splice(index, 1);
    setRules(updated);
  };

  const handleAddStep = (ruleIndex) => {
    const updated = [...rules];
    const currentSteps = updated[ruleIndex].steps;
    currentSteps.push({ order: currentSteps.length + 1, role: 'manager' });
    setRules(updated);
  };

  const handleUpdateStepRole = (ruleIndex, stepIndex, newRole) => {
    const updated = [...rules];
    updated[ruleIndex].steps[stepIndex].role = newRole;
    setRules(updated);
  };

  const handleRemoveStep = (ruleIndex, stepIndex) => {
    const updated = [...rules];
    updated[ruleIndex].steps.splice(stepIndex, 1);
    // Re-index remaining steps
    updated[ruleIndex].steps.forEach((s, i) => s.order = i + 1);
    setRules(updated);
  };

  const handleSave = async () => {
    try {
      setErrorMsg('');
      setSuccessMsg('');
      // Sort rules descending by threshold for consistency
      const payload = [...rules].sort((a, b) => b.amount_threshold - a.amount_threshold);
      
      await axios.post('/api/settings/rules', { rules: payload });
      setSuccessMsg('Save Policy successful!');
      fetchRules();
    } catch (err) {
      setErrorMsg('Save failed. Please try again.');
    }
  };

  if (userRole !== 'admin') return null;

  if (loading) return <div className="p-8"><p className="text-14px">Loading...</p></div>;

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div>
        <h1 className="text-28px font-bold">Policy & Rules Settings</h1>
        <p className="text-14px opacity-70 mt-2">Configure multi-level approval matrices and cascading financial thresholds seamlessly.</p>
      </div>

      {errorMsg && (
        <Card className="border-destructive bg-destructive/10">
          <CardContent className="p-4 text-destructive">{errorMsg}</CardContent>
        </Card>
      )}

      {successMsg && (
        <Card className="border-primary bg-primary/10">
          <CardContent className="p-4 text-primary">{successMsg}</CardContent>
        </Card>
      )}

      <div className="space-y-6">
        {rules.map((rule, rIndex) => (
          <Card key={rule.id} className="bg-secondary">
            <CardHeader className="flex flex-row items-center justify-between pb-4 space-y-0">
              <div className="space-y-1">
                <CardTitle className="text-20px font-semibold">Rule Matrix</CardTitle>
                <CardDescription className="text-14px">Limits and execution steps</CardDescription>
              </div>
              <Button variant="ghost" className="text-destructive hover:bg-destructive/10 hover:text-destructive" onClick={() => handleRemoveRule(rIndex)}>
                Delete Rule
              </Button>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Rule Name</Label>
                  <Input 
                    value={rule.name} 
                    onChange={e => handleUpdateRule(rIndex, 'name', e.target.value)} 
                    placeholder="e.g. Standard Expenses"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Threshold Amount (Base Currency)</Label>
                  <Input 
                    type="number"
                    value={rule.amount_threshold} 
                    onChange={e => handleUpdateRule(rIndex, 'amount_threshold', e.target.value)} 
                  />
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <Label className="text-16px font-semibold">Approval Steps</Label>
                  <Button variant="outline" size="sm" onClick={() => handleAddStep(rIndex)}>Add Step</Button>
                </div>
                
                {rule.steps.map((step, sIndex) => (
                  <div key={sIndex} className="flex items-center gap-4 bg-background p-3 rounded-md border">
                    <div className="flex items-center justify-center bg-muted text-muted-foreground rounded-full w-6 h-6 text-xs font-bold">
                      {step.order}
                    </div>
                    <div className="flex-1">
                      <Select value={step.role} onValueChange={(val) => handleUpdateStepRole(rIndex, sIndex, val)}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select approver role" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="manager">Manager</SelectItem>
                          <SelectItem value="director">Director</SelectItem>
                          <SelectItem value="admin">Admin</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <Button variant="ghost" size="sm" onClick={() => handleRemoveStep(rIndex, sIndex)} className="text-destructive">Remove</Button>
                  </div>
                ))}
                
                {rule.steps.length === 0 && (
                  <p className="text-14px opacity-70 text-center py-2">No steps configured. Expenses under this threshold will auto-approve instantly.</p>
                )}
              </div>
            </CardContent>
          </Card>
        ))}

        <Button variant="outline" className="w-full border-dashed" onClick={handleAddRule}>
          + Add New Rule Matrix
        </Button>
      </div>

      <Separator />

      <div className="flex justify-end pt-4">
        <Button className="bg-primary px-8" onClick={handleSave}>Save Policy</Button>
      </div>
    </div>
  );
}
