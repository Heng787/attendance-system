import 'package:flutter/material.dart';
import 'package:geolocator/geolocator.dart';
import 'qr_scan_screen.dart';

class CheckinScreen extends StatefulWidget {
  @override
  _CheckinScreenState createState() => _CheckinScreenState();
}

class _CheckinScreenState extends State<CheckinScreen> {
  String _statusMessage = 'Ready to check in';
  bool _isLoading = false;

  Future<Position?> _determinePosition() async {
    bool serviceEnabled;
    LocationPermission permission;

    serviceEnabled = await Geolocator.isLocationServiceEnabled();
    if (!serviceEnabled) {
      setState(() => _statusMessage = 'Location services are disabled.');
      return null;
    }

    permission = await Geolocator.checkPermission();
    if (permission == LocationPermission.denied) {
      permission = await Geolocator.requestPermission();
      if (permission == LocationPermission.denied) {
        setState(() => _statusMessage = 'Location permissions are denied');
        return null;
      }
    }
    
    if (permission == LocationPermission.deniedForever) {
      setState(() => _statusMessage = 'Location permissions are permanently denied.');
      return null;
    } 

    return await Geolocator.getCurrentPosition(desiredAccuracy: LocationAccuracy.high);
  }

  Future<void> _handleTapCheckIn() async {
    setState(() {
      _isLoading = true;
      _statusMessage = 'Fetching location...';
    });

    final position = await _determinePosition();
    if (position == null) {
      setState(() => _isLoading = false);
      return;
    }

    setState(() => _statusMessage = 'Sending TAP check-in...');
    
    // Simulate API call to checkin_service.dart
    await Future.delayed(const Duration(seconds: 1));
    
    setState(() {
      _isLoading = false;
      _statusMessage = 'Successfully checked in via TAP!\nLat: ${position.latitude}\nLng: ${position.longitude}';
    });
  }

  Future<void> _handleQRCheckIn() async {
    final qrToken = await Navigator.push(
      context,
      MaterialPageRoute(builder: (context) => QrScanScreen()),
    );

    if (qrToken != null) {
      setState(() {
        _isLoading = true;
        _statusMessage = 'Fetching location for QR check-in...';
      });

      final position = await _determinePosition();
      if (position == null) {
        setState(() => _isLoading = false);
        return;
      }

      setState(() => _statusMessage = 'Sending QR check-in...');
      
      // Simulate API call
      await Future.delayed(const Duration(seconds: 1));
      
      setState(() {
        _isLoading = false;
        _statusMessage = 'Successfully checked in via QR!\nToken: $qrToken';
      });
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(title: const Text('Attendance Check-In')),
      body: Center(
        child: Padding(
          padding: const EdgeInsets.all(24.0),
          child: Column(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              Text(
                _statusMessage,
                textAlign: TextAlign.center,
                style: Theme.of(context).textTheme.titleMedium,
              ),
              const SizedBox(height: 48),
              if (_isLoading) 
                const CircularProgressIndicator()
              else ...[
                SizedBox(
                  width: double.infinity,
                  height: 64,
                  child: ElevatedButton.icon(
                    icon: const Icon(Icons.touch_app, size: 28),
                    label: const Text('TAP TO CHECK IN', style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold)),
                    onPressed: _handleTapCheckIn,
                    style: ElevatedButton.styleFrom(
                      backgroundColor: Colors.blue,
                      foregroundColor: Colors.white,
                      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
                    ),
                  ),
                ),
                const SizedBox(height: 24),
                SizedBox(
                  width: double.infinity,
                  height: 64,
                  child: OutlinedButton.icon(
                    icon: const Icon(Icons.qr_code_scanner, size: 28),
                    label: const Text('SCAN QR CODE', style: TextStyle(fontSize: 18, fontWeight: FontWeight.bold)),
                    onPressed: _handleQRCheckIn,
                    style: OutlinedButton.styleFrom(
                      side: const BorderSide(color: Colors.blue, width: 2),
                      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12)),
                    ),
                  ),
                ),
              ],
            ],
          ),
        ),
      ),
    );
  }
}