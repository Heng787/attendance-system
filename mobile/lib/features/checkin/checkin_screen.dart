import 'package:flutter/material.dart';
import 'package:geolocator/geolocator.dart';
import 'qr_scan_screen.dart';

class CheckinScreen extends StatefulWidget {
  const CheckinScreen({super.key});

  @override
  State<CheckinScreen> createState() => _CheckinScreenState();
}

class _CheckinScreenState extends State<CheckinScreen> {
  String _statusMessage = 'Ready to check in';
  bool _isTapLoading = false;
  bool _isQrLoading = false;

  bool get _isAnyLoading => _isTapLoading || _isQrLoading;

  /// Throws an exception if location cannot be determined,
  /// allowing the caller to show a localized error message.
  Future<Position> _determinePosition() async {
    bool serviceEnabled = await Geolocator.isLocationServiceEnabled();
    if (!serviceEnabled) {
      throw Exception(
          'Location services are disabled. Please enable them in settings.');
    }

    LocationPermission permission = await Geolocator.checkPermission();
    if (permission == LocationPermission.denied) {
      permission = await Geolocator.requestPermission();
      if (permission == LocationPermission.denied) {
        throw Exception('Location permissions are denied.');
      }
    }

    if (permission == LocationPermission.deniedForever) {
      throw Exception(
          'Location permissions are permanently denied. Please enable them in system settings.');
    }

    return await Geolocator.getCurrentPosition(
        desiredAccuracy: LocationAccuracy.high);
  }

  void _showError(String message) {
    // Strip the "Exception: " prefix if present
    final cleanMessage = message.replaceAll('Exception: ', '');
    ScaffoldMessenger.of(context).showSnackBar(
      SnackBar(
        content: Text(cleanMessage),
        backgroundColor: Theme.of(context).colorScheme.error,
        behavior: SnackBarBehavior.floating,
      ),
    );
  }

  Future<void> _handleTapCheckIn() async {
    setState(() {
      _isTapLoading = true;
      _statusMessage = 'Fetching location...';
    });

    try {
      final position = await _determinePosition();

      setState(() => _statusMessage = 'Sending TAP check-in...');

      // TODO: Simulate API call to checkin_service.dart
      await Future.delayed(const Duration(seconds: 1));

      setState(() {
        _statusMessage =
            'Successfully checked in via TAP!\nLat: ${position.latitude.toStringAsFixed(4)}\nLng: ${position.longitude.toStringAsFixed(4)}';
      });
    } catch (e) {
      _showError(e.toString());
      setState(() => _statusMessage = 'Ready to check in');
    } finally {
      setState(() => _isTapLoading = false);
    }
  }

  Future<void> _handleQRCheckIn() async {
    final qrToken = await Navigator.push(
      context,
      MaterialPageRoute(builder: (context) => const QrScanScreen()),
    );

    if (qrToken != null) {
      setState(() {
        _isQrLoading = true;
        _statusMessage = 'Fetching location for QR check-in...';
      });

      try {
        final position = await _determinePosition();

        setState(() => _statusMessage = 'Sending QR check-in...');

        // TODO: Simulate API call
        await Future.delayed(const Duration(seconds: 1));

        setState(() {
          _statusMessage = 'Successfully checked in via QR!\nToken: $qrToken';
        });
      } catch (e) {
        _showError(e.toString());
        setState(() => _statusMessage = 'Ready to check in');
      } finally {
        setState(() => _isQrLoading = false);
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    final colorScheme = Theme.of(context).colorScheme;

    return Scaffold(
      appBar: AppBar(title: const Text('Attendance Check-In')),
      body: Center(
        child: Padding(
          padding: const EdgeInsets.all(24.0),
          child: Column(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              // Status Message Area (Fixed height prevents UI jumping)
              SizedBox(
                height: 80,
                child: Center(
                  child: Text(
                    _statusMessage,
                    textAlign: TextAlign.center,
                    style: Theme.of(context).textTheme.titleMedium,
                  ),
                ),
              ),
              const SizedBox(height: 24),

              // TAP Check-In Button
              SizedBox(
                width: double.infinity,
                height: 64,
                child: ElevatedButton.icon(
                  icon: _isTapLoading
                      ? SizedBox(
                          width: 24,
                          height: 24,
                          child: CircularProgressIndicator(
                            color: colorScheme.onPrimary,
                            strokeWidth: 2.5,
                          ),
                        )
                      : const Icon(Icons.touch_app, size: 28),
                  label: Text(
                    _isTapLoading ? 'CHECKING IN...' : 'TAP TO CHECK IN',
                    style: const TextStyle(
                        fontSize: 18, fontWeight: FontWeight.bold),
                  ),
                  // Disable button if anything is loading
                  onPressed: _isAnyLoading ? null : _handleTapCheckIn,
                  style: ElevatedButton.styleFrom(
                    backgroundColor: colorScheme.primary,
                    foregroundColor: colorScheme.onPrimary,
                    shape: RoundedRectangleBorder(
                      borderRadius: BorderRadius.circular(12),
                    ),
                  ),
                ),
              ),
              const SizedBox(height: 24),

              // QR Check-In Button
              SizedBox(
                width: double.infinity,
                height: 64,
                child: OutlinedButton.icon(
                  icon: _isQrLoading
                      ? SizedBox(
                          width: 24,
                          height: 24,
                          child: CircularProgressIndicator(
                            color: colorScheme.primary,
                            strokeWidth: 2.5,
                          ),
                        )
                      : const Icon(Icons.qr_code_scanner, size: 28),
                  label: Text(
                    _isQrLoading ? 'PROCESSING QR...' : 'SCAN QR CODE',
                    style: const TextStyle(
                        fontSize: 18, fontWeight: FontWeight.bold),
                  ),
                  // Disable button if anything is loading
                  onPressed: _isAnyLoading ? null : _handleQRCheckIn,
                  style: OutlinedButton.styleFrom(
                    side: BorderSide(color: colorScheme.primary, width: 2),
                    foregroundColor: colorScheme.primary,
                    shape: RoundedRectangleBorder(
                      borderRadius: BorderRadius.circular(12),
                    ),
                  ),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
