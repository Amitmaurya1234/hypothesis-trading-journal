import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';

export function FormBuilder() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Form Builder</h1>
        <p className="text-slate-400">Create reusable journal forms with custom fields</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Coming Soon</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 text-slate-400">
          <p>Form Builder features:</p>
          <ul className="list-disc list-inside space-y-2">
            <li>Add/reorder/group fields (text, number, date/time, boolean, select, rating, URL, image/file)</li>
            <li>Required/optional rules, defaults, validation ranges, conditional visibility</li>
            <li>Calculated fields with circular-dependency prevention</li>
            <li>Preview and version management</li>
            <li>Stable field IDs; published schema immutable for existing experiments</li>
          </ul>
          <Button variant="outline" disabled>Create New Form</Button>
        </CardContent>
      </Card>
    </div>
  );
}