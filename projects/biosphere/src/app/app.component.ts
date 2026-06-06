import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

interface Order {
  id: string;
  client: string;
  product: string;
  amount: number;
  date: string;
}

@Component({
  selector: 'app-biosphere-root',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './app.component.html',
  styleUrl: './app.component.css'
})
export class AppComponent implements OnInit {
  orders: Order[] = [
    { id: '1021', client: 'Stark Industries', product: 'SaaS Enterprise Licenses', amount: 4500, date: '11:45' },
    { id: '1022', client: 'Wayne Enterprises', product: 'Cloud Consulting', amount: 2300, date: '12:10' },
    { id: '1023', client: 'Acme Corp', product: 'API Infrastructure SSO', amount: 5650, date: '13:02' }
  ];

  // Sales KPIs
  salesTarget: number = 25000;
  currentSales: number = 12450; // starts synced with Shell

  // Form Model
  clientName: string = '';
  selectedProduct: string = 'SaaS Enterprise Licenses';
  quantity: number = 1;
  pricePerUnit: number = 1500;

  ngOnInit() {
    this.dispatchEvent('core-log', {
      source: 'VENTAS',
      message: 'Canal de facturación e ingresos iniciado. Monitoreo de meta diaria activo.',
      type: 'info'
    });
  }

  registerSale() {
    if (!this.clientName || this.quantity <= 0 || this.pricePerUnit <= 0) {
      alert('Por favor, ingrese un cliente y valores válidos.');
      return;
    }

    const orderAmount = this.quantity * this.pricePerUnit;
    const newOrder: Order = {
      id: Math.floor(1024 + Math.random() * 9000).toString(),
      client: this.clientName,
      product: this.selectedProduct,
      amount: orderAmount,
      date: new Date().toTimeString().split(' ')[0].substring(0, 5)
    };

    this.orders.unshift(newOrder); // Add to beginning
    this.currentSales += orderAmount;

    // Dispatch CustomEvent to notify Shell to log the sale and increment its salesToday live KPI
    this.dispatchEvent('core-log', {
      source: 'VENTAS',
      message: `ORDEN COMPLETA #${newOrder.id}: ${newOrder.client} adquirió ${newOrder.product} (Monto: $${newOrder.amount.toLocaleString()} USD).`,
      type: 'success',
      eventType: 'sale', // triggers count on shell
      val: orderAmount
    });

    // Reset Form
    this.clientName = '';
    this.quantity = 1;
    this.pricePerUnit = 1500;
  }

  get targetPercentage(): number {
    return Math.min(100, Math.round((this.currentSales / this.salesTarget) * 100));
  }

  // Calculate SVG Circle Stroke Offset
  get strokeDashoffset(): number {
    const radius = 54;
    const circumference = 2 * Math.PI * radius;
    const progress = this.targetPercentage / 100;
    return circumference * (1 - progress);
  }

  private dispatchEvent(name: string, detail: any) {
    const customEvent = new CustomEvent(name, { detail });
    window.dispatchEvent(customEvent);
  }
}
